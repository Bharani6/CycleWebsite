export interface StoreInfo {
  readonly name: string;
  readonly tagline: string;
  readonly proprietors: readonly string[];
  readonly phoneDisplay: string;
  readonly phoneHref: string;
  readonly whatsappNumber: string;
  readonly whatsappDisplay: string;
  readonly whatsappDefaultMessage: string;
  readonly whatsappHref: string;
  readonly addressLine1: string;
  readonly addressLine2: string;
  readonly fullAddress: string;
  readonly hours: string;
  readonly mapEmbedUrl: string;
  readonly mapDirectionsUrl: string;
  readonly brands: readonly string[];
  readonly availableProducts: readonly string[];
}

const WHATSAPP_NUMBER = '918610484317';
const WHATSAPP_DEFAULT_MESSAGE =
  'Hi Sathya Cycle Mart, I would like to buy or look for a cycle. Please share available models and prices.';

export function buildWhatsAppUrl(message: string = WHATSAPP_DEFAULT_MESSAGE): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const STORE_INFO: StoreInfo = {
  name: 'Sathya Cycle Mart',
  tagline: 'It’s Time To Ride...',
  proprietors: ['R. Dhandapani', 'D. Sathya'],
  phoneDisplay: '+91 94428 52729',
  phoneHref: 'tel:+919442852729',
  whatsappNumber: WHATSAPP_NUMBER,
  whatsappDisplay: '+91 86104 84317',
  whatsappDefaultMessage: WHATSAPP_DEFAULT_MESSAGE,
  whatsappHref: buildWhatsAppUrl(),
  addressLine1: 'No.1-D.D.D.C Building, Pennagaram Road, Near Indian Bank',
  addressLine2: 'Dharmapuri - 636701, Tamil Nadu',
  fullAddress:
    'No.1-D.D.D.C Building, Pennagaram Road, Near Indian Bank, Dharmapuri - 636701, Tamil Nadu',
  hours: 'Mon – Sun: 9:30 AM – 8:30 PM',
  mapEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3900.6510715772183!2d78.16049627506246!3d12.136009688107748!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bac1794a30dc281%3A0xc6fd48a9b3604399!2sSATHYA%20CYCLE%20MART!5e0!3m2!1sen!2sin!4v1798693085402!5m2!1sen!2sin',
  mapDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=12.136009688107748,78.16049627506246',
  brands: [
    'Hercules',
    'Hero Cycles',
    'BSA',
    'Montra',
    'Firefox',
    'Leader Cycles',
    'Avon',
  ],
  availableProducts: [
    'Walker',
    'Tri-Cycle',
    'Lady Bird',
    'Battery Bikes',
    'Battery Cars',
    'Scooter',
    'Gear Fat Bike',
    'Kids Bicycle',
    'Spare Parts',
  ],
};
