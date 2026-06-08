import React, { useState } from 'react';
import { Parada, ConfiguracaoViagem } from './types';
import FormularioParada from './components/FormularioParada';
import TabelaResultados from './components/TabelaResultados';
import { Truck, Settings, HelpCircle, X, BookOpen, Calculator } from 'lucide-react';

export default function App() {
  // Config com valores iniciais: 1500 km, R$ 10.000
  const [config, setConfig] = useState<ConfiguracaoViagem>({
    distanciaTotal: 1500,
    valorTotal: 10000,
  });

  // Estado para controlar a exibição do modal de explicação
  const [modalExplicacaoAberto, setModalExplicacaoAberto] = useState(false);

  // Paradas iniciais (exemplo solicitado pelo usuário)
  // - A: 400 km, 200 kg
  // - B: 800 km, 600 kg
  // - C: 1500 km (fim da rota), 1200 kg
  const paradasIniciais: Parada[] = [
    {
      id: 'parada-a',
      identificacao: 'Pacote A (Parada 1)',
      quilometragem: 400,
      peso: 200,
    },
    {
      id: 'parada-b',
      identificacao: 'Pacote B (Parada 2)',
      quilometragem: 800,
      peso: 600,
    },
    {
      id: 'parada-c',
      identificacao: 'Pacote C (Parada 3 / Destino Final)',
      quilometragem: 1500,
      peso: 1200,
    },
  ];

  const [paradas, setParadas] = useState<Parada[]>(paradasIniciais);

  // Manipuladores de eventos
  const handleAdicionarParada = (novaParada: Omit<Parada, 'id'>) => {
    const paradaCompleta: Parada = {
      id: 'parada-' + Date.now(),
      ...novaParada,
    };
    setParadas([...paradas, paradaCompleta]);
  };

  const handleRemoverParada = (id: string) => {
    setParadas(paradas.filter((p) => p.id !== id));
  };

  const handleLimparTodas = () => {
    setParadas([]);
  };

  const handleConfigChange = (field: keyof ConfiguracaoViagem, value: string) => {
    const numValue = parseFloat(value);
    setConfig((prev) => ({
      ...prev,
      [field]: isNaN(numValue) ? 0 : numValue,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased font-sans flex flex-col justify-between">
      <div>
        {/* Cabeçalho da aplicação - Ferramenta de uso interno */}
        <header className="bg-white border-b border-slate-200 py-3.5 px-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-slate-800 text-white rounded">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-bold text-slate-900 tracking-tight">
                  Rateador de Frete Fracionado
                </h1>
                <p className="text-[11px] text-slate-400">Sistema Interno de Cálculo Logístico</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setModalExplicacaoAberto(true)}
                className="cursor-pointer text-xs font-semibold px-3 py-1.5 border border-slate-200 rounded text-slate-700 bg-white hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-2xs"
                title="Explicar como funciona a lógica matemática deste cálculo"
              >
                <HelpCircle className="w-4 h-4 text-indigo-600" />
                Como o Cálculo é Feito?
              </button>
            </div>
          </div>
        </header>

        {/* Bloco de Conteúdo Principal */}
        <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
          
          {/* Informações Gerais */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5" />
              Informações Gerais do Frete Total
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Valor total do frete cobrado */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  Valor Total do Frete (R$)
                </label>
                <div className="relative rounded-lg shadow-inner">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400 font-mono">
                    R$
                  </span>
                  <input
                    type="number"
                    step="any"
                    min="1"
                    value={config.valorTotal || ''}
                    onChange={(e) => handleConfigChange('valorTotal', e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-slate-200 focus:border-slate-400 focus:ring-0 text-slate-800 font-bold font-mono"
                    placeholder="Ex: 10000.00"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Este valor total será rateado proporcionalmente.</p>
              </div>

              {/* Distancia maxima de rota */}
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  Distância Total do Percurso (km)
                </label>
                <div className="relative rounded-lg shadow-inner">
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={config.distanciaTotal || ''}
                    onChange={(e) => handleConfigChange('distanciaTotal', e.target.value)}
                    className="w-full pl-3 pr-9 py-2 text-sm rounded-lg border border-slate-200 focus:border-slate-400 focus:ring-0 text-slate-800 font-bold font-mono"
                    placeholder="Ex: 1500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 font-mono">
                    km
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Nenhuma parada pode ser cadastrada além deste quilômetro final.</p>
              </div>
            </div>
          </div>

          {/* Adicionador e Tabela de Resultados */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              <FormularioParada
                distanciaMaxima={config.distanciaTotal}
                onAdicionar={handleAdicionarParada}
              />
            </div>
            
            <div className="lg:col-span-8">
              <TabelaResultados
                paradas={paradas}
                config={config}
                onRemoverParada={handleRemoverParada}
                onLimparTodas={handleLimparTodas}
              />
            </div>
          </div>

        </main>
      </div>

      {/* Modal Educativo: Explicação Detalhada do Cálculo Logístico */}
      {modalExplicacaoAberto && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-55">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 md:p-8 relative">
            
            <button
              onClick={() => setModalExplicacaoAberto(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1.5 hover:bg-slate-100 rounded transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 pb-4 border-b border-slate-100 mb-6">
              <BookOpen className="w-6 h-6 text-indigo-600" />
              <h2 className="text-lg font-extrabold text-slate-900">
                A Matemática por Trás do Rateio
              </h2>
            </div>

            <div className="space-y-6 text-slate-700 text-sm leading-relaxed">
              
              <section className="space-y-2">
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-600 block"></span>
                  Por que multiplicar Peso por Distância?
                </h3>
                <p>
                  Imagine duas cobranças simplistas e por que elas falham:
                </p>
                <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
                  <li>
                    Se dividíssemos <strong>apenas pela distância (km)</strong>: Um pacote minúsculo que viajou 1.500 km pagaria mais do que 50 toneladas de ferro levadas por 500 km. Seria injusto pelo peso físico tomado.
                  </li>
                  <li>
                    Se dividíssemos <strong>apenas pelo peso (kg)</strong>: Uma entrega super pesada deixada logo a 10 km da origem pagaria quase todo o frete, enquanto um pacote idêntico levado até o fim absoluto da jornada (1.500 km) não pagaria quase nada pela distância. Seria injusto com o combustível gasto para rodar o trajeto.
                  </li>
                </ul>
                <p className="text-xs text-slate-600 mt-2">
                  A solução justa é a unidade de <strong>Trabalho Logístico</strong> (multiplicação entre as duas variáveis). Ela calcula o custo multiplicando o peso de cada pacote pela distância em que ele esteve embarcado.
                </p>
              </section>

              <section className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                <h3 className="font-bold text-slate-800 text-xs uppercase mb-3 text-indigo-700 flex items-center gap-1">
                  <Calculator className="w-4 h-4" />
                  Passo a Passo da Fórmula
                </h3>
                
                <div className="space-y-4 font-sans text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">Passo 1: Trabalho por Parada</span>
                    <p className="text-slate-600 mb-1">Calculamos o esforço individual de cada parada multiplicando seu peso pela km.</p>
                    <div className="bg-white px-3 py-2 rounded border border-slate-200 font-mono text-center font-bold text-indigo-600 text-xs inline-block">
                      Trabalho = Peso (kg) × Distância da Entrega (km)
                    </div>
                  </div>

                  <div>
                    <span className="font-bold text-slate-800 block">Passo 2: Soma de todos os Trabalhos</span>
                    <p className="text-slate-600 mb-1">Somamos os resultados individuais de todas as paradas cadastrados no sistema.</p>
                    <div className="bg-white px-3 py-2 rounded border border-slate-200 font-mono text-center font-bold text-indigo-600 text-xs inline-block">
                      Trabalho Total = Trabalho A + Trabalho B + Trabalho C ...
                    </div>
                  </div>

                  <div>
                    <span className="font-bold text-slate-800 block">Passo 3: Distribuição Proporcional do Frete</span>
                    <p className="text-slate-600 mb-1">A porcentagem de cada um no frete acumulado é a proporção do seu trabalho sobre o total.</p>
                    <div className="bg-white px-3 py-2 rounded border border-slate-200 font-mono text-center font-bold text-indigo-600 text-[11px] block whitespace-pre-wrap leading-normal">
                      Porcentagem (%) = (Trabalho do Pacote ÷ Trabalho Total) × 100
                      {"\n"}
                      Frete Rateado = Valor Total × Porcentagem (%)
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-2 border-t border-slate-100 pt-4">
                <h3 className="font-bold text-slate-800 text-sm">
                  Exemplo Prático (Seu caso de R$ 10.000)
                </h3>
                <p className="text-xs text-slate-600 leading-normal">
                  Se você tiver três pacotes (A: 200kg a 400km; B: 600kg a 800km; C: 1200kg a 1500km):
                  <br /><strong>- Trabalho A:</strong> 200 × 400 = 80.000 kg·km
                  <br /><strong>- Trabalho B:</strong> 600 × 800 = 480.000 kg·km
                  <br /><strong>- Trabalho C:</strong> 1200 × 1500 = 1.800.000 kg·km
                  <br /><strong>- Soma dos Trabalhos:</strong> 2.360.000 kg·km.
                  <br />O pacote A gerou apenas 3.39% do trabalho total. Portanto, ele pagará R$ 338,98.
                  <br />O pacote C gerou 76.27% do trabalho total e pagará R$ 7.627,12.
                </p>
              </section>

              <div className="pt-2">
                <button
                  onClick={() => setModalExplicacaoAberto(false)}
                  className="cursor-pointer w-full py-2.5 bg-slate-800 hover:bg-slate-950 text-white text-xs font-semibold rounded-lg transition-colors"
                >
                  Entendi e Quero Voltar ao Rateio
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Rodapé minimalista de uso interno */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-400 font-medium">
        <div className="max-w-7xl mx-auto px-4">
          <span>Rateador de Carga - Uso Interno Logístico</span>
        </div>
      </footer>
    </div>
  );
}

