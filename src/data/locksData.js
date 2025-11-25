// data/locksData.js

const locksData = [
  {
    id: 'lock1',
    color: '🟥 Red',
    title: 'Equivalent Fractions',
    paperData: ['1/3', '4/8', '3/5', '3/6',"3/9", "4/12"],
    variants: [
      { prompt: "How many fractions are equivalent to 1/2?", answer: "2" },
      { prompt: "Add the numerators of all fractions equivalent to 1/3.", answer: "8" },
      { prompt: "Which fraction is not equivalent to any of the others?", answer: "3/5" }
    ]
  },
  {
    id: 'lock2',
    color: '🟧 Orange',
    title: 'Equivalent Fractions & Sums',
    paperData: ['2/3', '4/6', '8/12', '3/4', '6/8', '1/2', '2/4'],
    variants: [
      { prompt: "Compute the sum of all fractions equivalent to 2/3", answer: "2" },
      { prompt: "Compute the sum of all fractions equivalent to 1/2", answer: "1" },
      { prompt: "How many fractions have a value less than 2/3?", answer: "2" }
    ]
  },
  {
    id: 'lock3',
    color: '🟨 Yellow',
    title: 'Numerator & Denominator',
    paperData: ['5/8',  '6/8', '10/16', '2/5', '9/12','15/24'],
    variants: [
      { prompt: "How many fractions have numerator with a multiple of 5?", answer: "3" },
      { prompt: "Add the numerators of fractions equivalent to 5/8.", answer: "30" },
      { prompt: "What's the largest fraction that has a prime number for its numerator? Write the fraction", answer: "5/8" }
    ]
  },
  {
    id: 'lock4',
    color: '🟩 Green',
    title: 'Powers of 10',
    paperData: ['0.3', '3', '30', '0.03', '300'],
    variants: [
      { prompt: "Multiply each number by 100. What's the smallest number now, after multiplication?", answer: "3" },
      { prompt: "Divide each number by 100. What's the largest number now, after division?", answer: "3" },
      { prompt: "Which number must be multiplied by 1000 to get 300?", answer: "0.3" }
    ]
  },
  {
    id: 'lock5',
    color: '🟦 Blue',
    title: 'Mixed Fractions & Powers of 10',
    paperData: ['1.5', '15', '0.15', '150'],
    variants: [
      { prompt: "Divide all numbers by 10. Which is now the largest? Write the number", answer: "15" },
      { prompt: "Divide letter D by 100. Which number on the paper matches this result? Write the number", answer: "1.5" },
      { prompt: "Identify the number that is 100 times smaller than letter B. Write the number", answer: "0.15" }
    ]
  },
  {
    id: 'lock6',
    color: '🟪 Purple',
    title: 'Division & Remainders',
    paperData: ['23 ÷ 5', '78 ÷ 6', '50 ÷ 8', '99 ÷ 10'],
    variants: [
      { prompt: "Which problems leave a remainder greater than or equal to 2? List the letters with a comma in between. Example: A,B,C,D", answer: "A,C,D" },
      { prompt: "Find all problems where the quotient is less than 12. List the letters with a comma in between. Example: A,B,C,D", answer: "A,C,D" },
      { prompt: "Which problem has the highest remainder? Write the letter", answer: "D" }
    ]
  },
  {
    id: 'lock7',
    color: '🟤 Brown',
    title: 'Fractions Comparison',
    paperData: ['1/4','2/8','4/12','3/5','6/10','2/3','4/6','5/9'],
    variants: [
    //   { prompt: "Order all fractions from smallest to largest. Which fraction is third?", answer: "1/3" },
      { prompt: "How many fractions are equivalent to 1/2?", answer: "0" },
      { prompt: "Add the numerators of all fractions with a value less than 1/2.", answer: "7" }
    ]
  }
];

export default locksData;
