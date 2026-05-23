import { useEffect, useState } from 'react';

const DISCIPLINE_QUOTES = [
  "Disciplina é escolher o que você quer mais do que o que você quer agora.",
  "Seu futuro é criado pelo que você faz hoje, não amanhã.",
  "A dor do treino ou a dor do arrependimento. Escolha.",
  "Campeões não são feitos em academias. Campeões são feitos de algo que têm bem dentro deles.",
  "A consistência é a chave para o sucesso.",
  "Não desista. Sofra agora, viva como um campeão depois.",
  "Seu corpo consegue fazer tudo. É sua mente que você precisa convencer.",
  "Mente forte, corpo forte. Disciplina cria ambos.",
  "Você não é cansado. Você é fraco.",
  "Cada repetição é uma escolha. Escolha vencer.",
  "O sucesso não é final, o fracasso não é fatal. É a coragem de continuar que importa.",
  "Transforme o desconforto em combustível.",
  "Você é mais forte do que pensa. Prove para você mesmo.",
  "Disciplina é liberdade.",
  "Pequenas ações, grandes resultados. Comece agora.",
];

export function DisciplineQuote() {
  const [quote, setQuote] = useState<string>('');

  useEffect(() => {
    // Selecionar uma frase aleatória ao montar
    const randomQuote = DISCIPLINE_QUOTES[Math.floor(Math.random() * DISCIPLINE_QUOTES.length)];
    setQuote(randomQuote);

    // Trocar a frase a cada 30 minutos
    const interval = setInterval(() => {
      const newQuote = DISCIPLINE_QUOTES[Math.floor(Math.random() * DISCIPLINE_QUOTES.length)];
      setQuote(newQuote);
    }, 30 * 60 * 1000);

    return () => clearInterval(interval);
  }, []);

  if (!quote) return null;

  return (
    <div className="bg-gradient-to-r from-red-600/10 to-red-900/10 border border-red-600/30 rounded-2xl p-6 mb-6">
      <p className="text-red-400 italic text-center font-medium leading-relaxed">
        "{quote}"
      </p>
    </div>
  );
}
