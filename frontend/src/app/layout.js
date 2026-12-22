import './globals.css'

export const metadata = {
  title: 'CV Craft — ExpertNow',
  description: 'Application intelligente de génération de CV',
}

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="bg-[#0a0a0f] min-h-screen">
        <nav className="h-13 bg-[#111118] border-b border-white/10 flex items-center px-5 gap-4 sticky top-0 z-50">
          <a href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center font-black text-white text-sm">C</div>
            <span className="text-white font-bold text-sm tracking-tight">CV Craft</span>
          </a>
          <div className="flex-1" />
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400 inline-block mr-1" />
            <span className="text-gray-400 text-xs">Google linked</span>
          </div>
          <a href="/" className="bg-[#16161f] border border-white/10 text-gray-300 rounded-lg px-3 py-1.5 text-xs font-semibold hover:border-white/20 transition">
            Dashboard
          </a>
        </nav>
        {children}
      </body>
    </html>
  )
}
