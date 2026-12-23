// Identify the original issuing bank from the first six card digits.
// Prefixes: https://abzarjibi.ir/validation/bank-card-checker
const banks = [
  { name: "بانک ملی ایران", logo: "bmi", prefixes: ["603799"] },
  { name: "بانک ملت", logo: "mellat", prefixes: ["610433", "991975"] },
  { name: "بانک صادرات", logo: "bsi", prefixes: ["603769"] },
  { name: "بانک تجارت", logo: "tejarat", prefixes: ["627353", "585983"] },
  { name: "بانک سپه", logo: "sepah", prefixes: ["589210"] },
  { name: "بانک کشاورزی", logo: "bki", prefixes: ["603770", "639217"] },
  { name: "بانک مسکن", logo: "maskan", prefixes: ["628023"] },
  { name: "بانک رفاه", logo: "rb", prefixes: ["589463"] },
  { name: "بانک اقتصاد نوین", logo: "en", prefixes: ["627412"] },
  {
    name: "بانک پارسیان",
    logo: "parsian",
    prefixes: ["622106", "627884", "639194"],
  },
  { name: "بانک پاسارگاد", logo: "bpi", prefixes: ["502229", "639347"] },
  { name: "بانک سامان", logo: "sb", prefixes: ["621986"] },
  { name: "بانک سینا", logo: "sina", prefixes: ["639346"] },
  { name: "پست بانک", logo: "post", prefixes: ["627760"] },
  { name: "بانک شهر", logo: "shahr", prefixes: ["502806", "504706"] },
  { name: "بانک آینده", logo: "ba", prefixes: ["636214"] },
  { name: "بانک سرمایه", logo: "sarmayeh", prefixes: ["639607"] },
  { name: "بانک دی", logo: "day", prefixes: ["502938"] },
  { name: "بانک کارآفرین", logo: "kar", prefixes: ["502910", "627488"] },
  { name: "بانک گردشگری", logo: "tourism", prefixes: ["505416", "505426"] },
  { name: "بانک توسعه صادرات", logo: "edbi", prefixes: ["627648"] },
  { name: "بانک مهر ایران", logo: "miran", prefixes: ["606373"] },
];

export function getCardBank(cardNumber: string) {
  if (cardNumber.length < 6) return undefined;
  return banks.find((bank) => bank.prefixes.includes(cardNumber.slice(0, 6)));
}
