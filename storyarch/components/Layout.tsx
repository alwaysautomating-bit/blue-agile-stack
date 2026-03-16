import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen relative dot-pattern flex flex-col selection:bg-[#B0413E] selection:text-[#F4F1EA]">
      {/* Background Orbits / Accents */}
      <div className="fixed top-[-10%] right-[-5%] w-[40rem] h-[40rem] bg-white/[0.02] rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-10%] left-[-5%] w-[30rem] h-[30rem] bg-[#B0413E]/[0.02] rounded-full blur-[100px] pointer-events-none"></div>

      <header className="p-6 md:p-10 flex justify-between items-center relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-2 h-2 rounded-full bg-[#F4F1EA]"></div>
          <span className="font-medium text-[#7A7A7A] tracking-widest text-[10px] uppercase">Blue Dot Technology</span>
        </div>
        <nav className="hidden md:block">
          <ul className="flex space-x-8 text-[10px] text-[#7A7A7A] font-bold uppercase tracking-[0.2em]">
            <li className="hover:text-[#F4F1EA] transition-colors cursor-pointer">Guide</li>
            <li className="hover:text-[#F4F1EA] transition-colors cursor-pointer">Templates</li>
            <li className="hover:text-[#F4F1EA] transition-colors cursor-pointer">Resources</li>
          </ul>
        </nav>
      </header>

      <main className="flex-grow flex flex-col items-center px-6 relative z-10 pb-20 w-full">
        {children}
      </main>

      <footer className="p-8 text-center text-[#7A7A7A] text-[10px] uppercase tracking-widest border-t border-white/[0.05] mt-auto relative z-10">
        &copy; {new Date().getFullYear()} Blue Dot Technology. Systems Thinking for Humans.
      </footer>
    </div>
  );
};

export default Layout;