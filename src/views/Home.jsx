import LibraryFooter from '../components/library/LibraryFooter.jsx'
import { useMetrics, VariantA } from './Preview.jsx'

export default function Home() {
  const metrics = useMetrics()

  return (
    <>
      <VariantA metrics={metrics} showBar={false} />
      <LibraryFooter />
    </>
  )
}
