export interface Parada {
  id: string;
  identificacao: string; // ex: "Parada A", "Entrega 1"
  quilometragem: number; // km da entrega
  peso: number;          // peso deixado nesta parada em kg
}

export interface ConfiguracaoViagem {
  distanciaTotal: number; // km total do primeiro ao último ponto
  valorTotal: number;     // valor total do frete em R$
}

export interface ResultadoRateio {
  id: string;
  identificacao: string;
  quilometragem: number;
  peso: number;
  esforco: number; // peso * quilometragem
  proporcao: number; // % do frete
  valorRateado: number; // R$ correspondente do frete
}
