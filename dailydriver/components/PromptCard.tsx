
import type { FC } from 'react';

const PromptCard: FC = () => {
  const prompts = [
    { q: "What did you do?", detail: "Progress since yesterday" },
    { q: "What will you do?", detail: "Goals for today" },
    { q: "Any blockers?", detail: "Obstacles in your way" }
  ];

  return (
    <div className="grid grid-cols-3 gap-2 md:gap-4 w-full max-w-4xl mx-auto mt-4 md:mt-12 px-2 md:px-4">
      {prompts.map((p, idx) => (
        <div key={idx} className="bg-slate-900/40 border border-slate-800 p-3 md:p-6 rounded-xl md:rounded-2xl hover:border-blue-500/30 transition-colors text-center md:text-left">
          <div className="text-blue-400 font-mono text-[10px] md:text-sm mb-1 md:mb-2">0{idx + 1}</div>
          <h3 className="text-xs md:text-lg font-medium text-slate-100 mb-1 leading-tight">{p.q}</h3>
          <p className="text-slate-500 text-[10px] md:text-sm hidden md:block">{p.detail}</p>
        </div>
      ))}
    </div>
  );
};

export default PromptCard;
