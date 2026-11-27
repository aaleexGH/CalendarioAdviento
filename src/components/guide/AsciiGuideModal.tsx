import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen, Search } from 'lucide-react';
import { ASCII_REFERENCE_TABLE } from '../../puzzles/puzzleEngine';

interface AsciiGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AsciiGuideModal: React.FC<AsciiGuideModalProps> = ({ isOpen, onClose }) => {
  const [filter, setFilter] = useState('');

  if (!isOpen) return null;

  const cleanFilter = filter.trim().toUpperCase();
  const filteredRows = ASCII_REFERENCE_TABLE.filter((row) => {
    if (!cleanFilter) return true;
    return (
      row.letter.includes(cleanFilter) ||
      String(row.decimal).includes(cleanFilter) ||
      row.binary.includes(cleanFilter) ||
      row.hex.toUpperCase().includes(cleanFilter)
    );
  });

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ascii-guide-title"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#09090D]/92"
          onClick={onClose}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border border-[#B89B59]/60 bg-[#110E14] p-5 sm:p-7 shadow-2xl text-[#E6E1DC]"
        >
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#B89B59]/25">
            <div className="flex items-center space-x-2">
              <BookOpen className="w-5 h-5 text-[#B89B59]" />
              <h2 id="ascii-guide-title" className="font-serif text-xl sm:text-2xl text-[#B89B59]">
                Guía Interactiva de Código ASCII
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-[#E6E1DC]/10 text-[#E6E1DC]/70 hover:text-[#B89B59] cursor-pointer"
              aria-label="Cerrar guía ASCII"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Explicación sencilla en 3 pasos */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5 text-xs">
            <div className="p-3 rounded-lg bg-[#09090D] border border-[#8B0015]/50">
              <strong className="font-mono text-[#D62839] block mb-1">1. ASCII Decimal</strong>
              <p className="text-[#E6E1DC]/80 leading-relaxed">
                Cada letra mayúscula tiene un número del <strong>65 (A)</strong> al <strong>90 (Z)</strong>. Por ejemplo, el número <code>89</code> es la letra <strong>Y</strong>.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#09090D] border border-[#B89B59]/40">
              <strong className="font-mono text-[#B89B59] block mb-1">2. Binario (8 bits)</strong>
              <p className="text-[#E6E1DC]/80 leading-relaxed">
                Combinación de ocho ceros y unos (ej. <code>01001001</code> = 73 = <strong>I</strong>). A veces está dividido en dos mitades de 4 bits.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#09090D] border border-[#8B0015]/50">
              <strong className="font-mono text-[#D62839] block mb-1">3. Hexadecimal (0x)</strong>
              <p className="text-[#E6E1DC]/80 leading-relaxed">
                Empieza por <code>0x</code> y usa números y letras A-F. Por ejemplo, <code>0x5A</code> equivale a 90 = <strong>Z</strong>.
              </p>
            </div>
          </div>

          {/* Buscador / Conversor instantáneo */}
          <div className="relative mb-4">
            <Search className="w-4 h-4 text-[#B89B59] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Escribe aquí cualquier código que hayas visto (ej: 89, 0x5A, 01001001)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#09090D] border border-[#B89B59]/50 text-xs sm:text-sm font-mono text-[#E6E1DC] placeholder-[#E6E1DC]/40 focus:outline-none focus:border-[#D62839]"
            />
          </div>

          {/* Tabla completa A-Z */}
          <div className="max-h-64 overflow-y-auto rounded-lg border border-[#E6E1DC]/15 bg-[#09090D]">
            <table className="w-full text-left font-mono text-xs">
              <thead className="bg-[#110E14] text-[#B89B59] sticky top-0 border-b border-[#B89B59]/25">
                <tr>
                  <th className="py-2 px-3">Letra</th>
                  <th className="py-2 px-3">Decimal</th>
                  <th className="py-2 px-3">Hexadecimal</th>
                  <th className="py-2 px-3">Binario (8 bits)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E1DC]/10">
                {filteredRows.map((r) => (
                  <tr key={r.letter} className="hover:bg-[#48101D]/30 transition-colors">
                    <td className="py-2 px-3 font-bold text-[#D62839] text-sm">{r.letter}</td>
                    <td className="py-2 px-3 text-[#E6E1DC]">{r.decimal}</td>
                    <td className="py-2 px-3 text-[#B89B59]">{r.hex}</td>
                    <td className="py-2 px-3 text-[#E6E1DC]/80">{r.binary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
