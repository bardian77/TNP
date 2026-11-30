// Face reading, done on the visitor's device with a small open model.
// The model files are served from this site (public/models), so nothing is sent anywhere.

export interface FaceReading {
  box: { x: number; y: number; w: number; h: number } // fractions of the picture
  age: number
  gender: string
  genderSure: number
  mood: string
  moodSure: number
}

let ready: Promise<typeof import('@vladmandic/face-api')> | null = null

function load() {
  ready ??= (async () => {
    const faceapi = await import('@vladmandic/face-api')
    const from = new URL('./models', document.baseURI).href
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(from),
      faceapi.nets.ageGenderNet.loadFromUri(from),
      faceapi.nets.faceExpressionNet.loadFromUri(from),
    ])
    return faceapi
  })()
  ready.catch(() => (ready = null))
  return ready
}

export async function readFaces(canvas: HTMLCanvasElement): Promise<FaceReading[]> {
  const faceapi = await load()
  const found = await faceapi
    .detectAllFaces(canvas, new faceapi.TinyFaceDetectorOptions({ inputSize: 608, scoreThreshold: 0.4 }))
    .withFaceExpressions()
    .withAgeAndGender()

  return found.map((f) => {
    const moods = Object.entries(f.expressions as unknown as Record<string, number>).sort((a, b) => b[1] - a[1])
    const [mood, moodSure] = moods[0]
    const b = f.detection.box
    return {
      box: { x: b.x / canvas.width, y: b.y / canvas.height, w: b.width / canvas.width, h: b.height / canvas.height },
      age: Math.round(f.age),
      gender: f.gender,
      genderSure: f.genderProbability,
      mood,
      moodSure,
    }
  })
}
