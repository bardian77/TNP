import { Board } from './components/Board'
import { StripMap } from './components/StripMap'
import { JourneyProvider, useJourney } from './journey'
import { Hidden } from './stops/Hidden'
import { Machine } from './stops/Machine'
import { PassItOn } from './stops/PassItOn'
import { Receipt } from './stops/Receipt'
import { Redraw } from './stops/Redraw'
import { Upload } from './stops/Upload'

function Route() {
  const { photo } = useJourney()
  if (!photo) return null
  return (
    <>
      <Hidden />
      <Upload />
      <Machine />
      <PassItOn />
      <Redraw />
      <Receipt />
    </>
  )
}

export function App() {
  return (
    <JourneyProvider>
      <a className="skip" href="#top">
        Skip to the start
      </a>
      <StripMap />
      <main>
        <Board />
        <Route />
      </main>
      <footer className="foot">
        <div className="wrap">
          <p>
            <strong>Follow one photo</strong> is an Experimentation Portfolio for The Networked Photograph (5IMAG022W), University of
            Westminster, 2026–27.
          </p>
          <p>
            It draws on Hito Steyerl’s “In Defense of the Poor Image” and “Mean Images”, Trevor Paglen’s “Invisible Images”, and Kate
            Crawford and Trevor Paglen’s “Excavating AI”.
          </p>
        </div>
      </footer>
    </JourneyProvider>
  )
}
