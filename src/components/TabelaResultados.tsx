import React from 'react';
import { Parada, ConfiguracaoViagem, ResultadoRateio } from '../types';
import { Trash2, FileSpreadsheet, Layers, AlertCircle } from 'lucide-react';

interface TabelaResultadosProps {
  paradas: Parada[];
  config: ConfiguracaoViagem;
  onRemoverParada: (id: string) => void;
  onLimparTodas: () => void;
}

export default function TabelaResultados({
  paradas,
  config,
  onRemoverParada,
  onLimparTodas,
}: TabelaResultadosProps) {
  // Calculate results on the fly
  const resultados: ResultadoRateio[] = paradas.map((p) => {
    const esforco = p.peso * p.quilometragem;
    return {
      id: p.id,
      identificacao: p.identificacao,
      quilometragem: p.quilometragem,
      peso: p.peso,
      esforco,
      proporcao: 0,
      valorRateated: 0, // dynamic
      valorRateado: 0,
    };
  });

  const somaEsforcos = resultados.reduce((acc, current) => acc + current.esforco, 0);

  // Compute proportion shares and cash amounts
  resultados.forEach((res) => {
    if (somaEsforcos > 0) {
      res.proporcao = res.esforco / somaEsforcos;
      res.valorRateado = res.proporcao * config.valorTotal;
    } else {
      res.proporcao = paradas.length > 0 ? 1 / paradas.length : 0;
      res.valorRateado = paradas.length > 0 ? config.valorTotal / paradas.length : 0;
    }
  });

  // Adjust penny round-offs
  const somaValoresRateados = resultados.reduce((acc, curr) => acc + curr.valorRateado, 0);
  const diferencaArredondamento = config.valorTotal - somaValoresRateados;
  if (Math.abs(diferencaArredondamento) > 0.001 && resultados.length > 0) {
    // Inject the penny difference to the highest weight stop to match total mathematically
    const indexMaiorEsforco = resultados.reduce(
      (idxMax, curr, idx, array) => (curr.esforco > array[idxMax].esforco ? idx : idxMax),
      0
    );
    resultados[indexMaiorEsforco].valorRateado += diferencaArredondamento;
  }

  // Export to simple semicolon-separated CSV (compatible with Brazilian regional Excel)
  const copiarParaExcel = () => {
    const cabecalho = 'Identificação da Parada;Distância da Parada (km);Peso Deixado (kg);Esforço (kg.km);Participação (%);Valor do Frete Rateado (R$)\n';
    const linhas = resultados
      .map(
        (r) =>
          `${r.identificacao};${r.quilometragem};${r.peso};${r.esforco.toFixed(0)};${(
            r.proporcao * 100
          ).toFixed(2)};${r.valorRateado.toFixed(2)}`
      )
      .join('\n');

    const totalCalculado = `${config.valorTotal.toFixed(2)}`;
    const rodape = `Total;;;;100.00%;${totalCalculado}`;

    navigator.clipboard.writeText(cabecalho + linhas + '\n' + rodape);
    alert(
      'Os resultados calculados foram copiados para sua área de transferência!\n\nVocê já pode abrir o Excel e apertar CTRL+V.'
    );
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div>
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
            Rateio Proporcional de Frete (Para cada Parada)
          </h3>
          <p className="text-xs text-slate-400">
            Abaixo é calculada a distribuição com base no esforço real de transporte
          </p>
        </div>

        {paradas.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              onClick={copiarParaExcel}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-semibold hover:bg-emerald-100 transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Copiar p/ Excel
            </button>
            <button
              onClick={onLimparTodas}
              className="cursor-pointer inline-flex items-center gap-1 py-1.5 px-2 text-slate-400 hover:text-red-600 rounded text-xs transition-colors"
            >
              Limpar Tudo
            </button>
          </div>
        )}
      </div>

      {paradas.length === 0 ? (
        <div className="text-center py-10 text-slate-400">
          <Layers className="w-8 h-8 text-slate-300 mx-auto mb-2 animate-pulse" />
          <p className="text-sm">Cadastre as paradas ao lado para gerar o rateio do frete.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-2.5">Identificação</th>
                  <th className="pb-2.5 font-mono text-center">Quilometragem (km)</th>
                  <th className="pb-2.5 font-mono text-center">Peso Deixado (kg)</th>
                  <th className="pb-2.5 font-mono text-center">Trabalho (kg × km)</th>
                  <th className="pb-2.5 text-center">Proporção (%)</th>
                  <th className="pb-2.5 text-right pr-2">Custo Rateado</th>
                  <th className="pb-2.5 text-right font-normal">Remover</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {resultados.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Identification */}
                    <td className="py-3 font-semibold text-slate-800">
                      {item.identificacao}
                    </td>

                    {/* Km */}
                    <td className="py-3 font-mono text-center text-slate-600">
                      {item.quilometragem.toLocaleString('pt-BR')} km
                    </td>

                    {/* Weight */}
                    <td className="py-3 font-mono text-center text-slate-600">
                      {item.peso.toLocaleString('pt-BR')} kg
                    </td>

                    {/* Work value: weight * distance */}
                    <td className="py-3 font-mono text-center text-slate-500 text-xs">
                      {item.esforco.toLocaleString('pt-BR')} kg·km
                    </td>

                    {/* Ratio */}
                    <td className="py-3 text-center">
                      <span className="inline-block bg-slate-100 text-slate-700 font-bold text-xs px-2 py-0.5 rounded-full">
                        {(item.proporcao * 100).toFixed(2)}%
                      </span>
                    </td>

                    {/* Cost allocated */}
                    <td className="py-3 text-right font-mono font-bold text-slate-900 pr-2">
                      R$ {item.valorRateado.toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>

                    {/* Actions */}
                    <td className="py-3 text-right">
                      <button
                        onClick={() => onRemoverParada(item.id)}
                        className="cursor-pointer text-slate-400 hover:text-red-500 p-1 rounded hover:bg-slate-100 transition-all inline-block"
                        title="Excluir Parada"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}

                {/* Total row summarized */}
                <tr className="bg-slate-50/50 font-semibold border-t border-slate-200">
                  <td className="py-3.5 pl-2 font-bold text-slate-700">Total</td>
                  <td colSpan={2} className="py-3.5"></td>
                  <td className="py-3.5 font-mono text-center text-slate-500 text-xs font-normal">
                    {somaEsforcos.toLocaleString('pt-BR')} kg·km
                  </td>
                  <td className="py-3.5 text-center text-slate-700">100.00%</td>
                  <td className="py-3.5 text-right font-mono font-extrabold text-slate-900 pr-2">
                    R$ {config.valorTotal.toLocaleString('pt-BR', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-3.5"></td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Quick Info calculation details to demonstrate accountability and trust */}
          <div className="bg-slate-50 rounded-lg p-3 text-slate-500 text-xs leading-normal flex gap-2 items-start border border-slate-100 mt-2">
            <AlertCircle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-700 block mb-0.5">Informações de Fórmula:</span>
              Como o rateio é baseado na multiplicação do **Peso × Quilometragem** de paradas individuais, uma parada mais distante ou mais pesada assume uma fatia maior do custo, o que é o padrão logístico real por quilômetro útil de viagem.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
