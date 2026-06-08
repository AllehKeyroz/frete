import React, { useState } from 'react';
import { Parada } from '../types';
import { PlusCircle, Info } from 'lucide-react';

interface FormularioParadaProps {
  distanciaMaxima: number;
  onAdicionar: (parada: Omit<Parada, 'id'>) => void;
}

export default function FormularioParada({ distanciaMaxima, onAdicionar }: FormularioParadaProps) {
  const [identificacao, setIdentificacao] = useState('');
  const [quilometragem, setQuilometragem] = useState<number | ''>('');
  const [peso, setPeso] = useState<number | ''>('');
  const [erro, setErro] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    if (!identificacao.trim()) {
      setErro('Informe uma identificação para a parada.');
      return;
    }

    const km = Number(quilometragem);
    if (isNaN(km) || km <= 0) {
      setErro('A quilometragem deve ser um número maior que zero.');
      return;
    }

    if (km > distanciaMaxima) {
      setErro(`A quilometragem não pode ultrapassar a distância total da rota (${distanciaMaxima} km).`);
      return;
    }

    const kg = Number(peso);
    if (isNaN(kg) || kg <= 0) {
      setErro('O peso deve ser um número maior que zero.');
      return;
    }

    onAdicionar({
      identificacao: identificacao.trim(),
      quilometragem: km,
      peso: kg,
    });

    // Reset simple form keeping it ready for the next entry
    setIdentificacao('');
    setQuilometragem('');
    setPeso('');
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
      <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
        Adicionar Nova Parada
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {erro && (
          <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-100 font-semibold">
            {erro}
          </div>
        )}

        {/* Identification */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">
            Parada/Identificação
          </label>
          <input
            type="text"
            required
            value={identificacao}
            onChange={(e) => setIdentificacao(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:border-slate-400 focus:ring-0 text-slate-800 font-medium placeholder-slate-400"
            placeholder="Ex: Parada A, Entrega Mercado, Cliente Final"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Kilometre */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Km da Parada
            </label>
            <div className="relative">
              <input
                type="number"
                min="1"
                step="any"
                required
                value={quilometragem === '' ? '' : quilometragem}
                onChange={(e) => setQuilometragem(e.target.value === '' ? '' : parseFloat(e.target.value))}
                className="w-full pl-3 pr-8 py-2 text-sm rounded-lg border border-slate-200 focus:border-slate-400 focus:ring-0 text-slate-800 font-mono font-medium"
                placeholder="Ex: 400"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 font-mono">
                km
              </span>
            </div>
          </div>

          {/* Weight */}
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">
              Peso do Pacote
            </label>
            <div className="relative">
              <input
                type="number"
                min="0.1"
                step="any"
                required
                value={peso === '' ? '' : peso}
                onChange={(e) => setPeso(e.target.value === '' ? '' : parseFloat(e.target.value))}
                className="w-full pl-3 pr-8 py-2 text-sm rounded-lg border border-slate-200 focus:border-slate-400 focus:ring-0 text-slate-800 font-mono font-medium"
                placeholder="Ex: 200"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 font-mono">
                kg
              </span>
            </div>
          </div>
        </div>

        <button
          type="submit"
          className="cursor-pointer w-full flex items-center justify-center gap-1.5 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-lg transition-colors shadow-xs"
        >
          <PlusCircle className="w-4 h-4" />
          Adicionar Esta Parada
        </button>
      </form>
    </div>
  );
}
