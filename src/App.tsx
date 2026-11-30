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
    </JourneyProvider>
  )
}
