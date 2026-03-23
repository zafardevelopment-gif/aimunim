import Header from '@/components/Header'

interface Props {
  title: string
  subtitle: string
  phase: string
}

export default function ComingSoon({ title, subtitle, phase }: Props) {
  return (
    <>
      <Header title={title} subtitle={subtitle} />
      <main className="main-content page-enter">
        <div className="coming-soon">
          <div className="coming-soon-icon">🚧</div>
          <h2>{title}</h2>
          <p>{phase} — Coming Soon</p>
        </div>
      </main>
    </>
  )
}
