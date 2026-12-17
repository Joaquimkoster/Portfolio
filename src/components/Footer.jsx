export default function Footer({ t }) {
  return (
    <footer className="footer">
      <a className="brand" href="#home"><span>Joaquim Köster</span></a>
      <span>{t('hero.focus').split('|').join(' / ')}</span>
      <a href="mailto:joaquimkoster@gmail.com">joaquimkoster@gmail.com ↗</a>
    </footer>
  )
}
