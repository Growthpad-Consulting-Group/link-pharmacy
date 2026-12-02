// Link Pharmacy branches. Edit these in the admin portal once the database is seeded; this list only seeds new databases.
export type Branch = {
  id: string;
  name: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  hours: string;
  services: string[];
};

export const SERVICES = ["Prescriptions", "Vaccinations", "Clinic", "Consultations"] as const;

const STANDARD_HOURS = "Mon to Fri 09:00 to 19:00, Sat 09:00 to 18:00, Sun and public holidays 10:00 to 15:00";

export const BRANCHES: Branch[] = [
  {
    id: "arcades",
    name: "Link Pharmacy Arcades",
    address: "Plot No 2374, Shop No 5, Arcades Shopping Centre, Great East Road",
    city: "Lusaka",
    phone: "+260 778 812 167",
    email: "linkarcades@gmail.com",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
  {
    id: "cosmopolitan",
    name: "Link Pharmacy Cosmopolitan",
    address: "Shop No 35, Cosmopolitan Mall, Cnr Kafue Road & Chawama Road, Makeni",
    city: "Lusaka",
    phone: "+260 778 812 168",
    email: "linkcosmopolitan@gmail.com",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
  {
    id: "eastpark",
    name: "Link Pharmacy Eastpark",
    address: "Plot No 5005, Shop 34B, Eastpark Shopping Mall, Cnr Great East Road & Thambo Mbeki Road",
    city: "Lusaka",
    phone: "+260 778 812 169",
    email: "linkeastpark@gmail.com",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
  {
    id: "gardencity",
    name: "Link Pharmacy Garden City",
    address: "Plot No 379A, Shop 2A, Garden City Shopping Centre, Near airport roundabout",
    city: "Lusaka",
    phone: "+260 778 812 170",
    email: "linkgardencity@gmail.com",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
  {
    id: "kafubu",
    name: "Link Pharmacy Kafubu",
    address: "Plot No 1925, Shop 13, Kafubu Mall, T3 Junction of President Avenue",
    city: "Ndola",
    phone: "+260 778 812 171",
    email: "linkndola@gmail.com",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
  {
    id: "kasumbalesa",
    name: "Link Pharmacy Kasumbalesa",
    address: "Kasumbalesa Mall, Shop 3, Plot P2/H2/N2/J2, T3, Congo Road",
    city: "Kasumbalesa",
    phone: "+260 976 255 556",
    email: "linkKasumbalesa@link.co.zm",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
  {
    id: "levy",
    name: "Link Pharmacy Levy",
    address: "Plot No 27455, Shop 304, Levy Business Park, Cnr Church Road & Kablenga Road",
    city: "Lusaka",
    phone: "+260 778 812 172",
    email: "linkpharmacylevy@gmail.com",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
  {
    id: "livingstone",
    name: "Link Pharmacy Livingstone",
    address: "Plot No 825, Shop 6, Mosi Oa Tunya Mall, Mosi Oa Tunya Road",
    city: "Livingstone",
    phone: "+260 778 812 173",
    email: "linklivingstone@gmail.com",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
  {
    id: "makeni",
    name: "Link Pharmacy Makeni",
    address: "Plot No 9471-72, Shop 4, Makeni Mall, Kafue Road",
    city: "Lusaka",
    phone: "+260 778 812 174",
    email: "linkmakeni@gmail.com",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
  {
    id: "mandahill",
    name: "Link Pharmacy Mandahill",
    address: "Plot No 79253, Shop 36, Mandahill Centre, Cnr Great East Road & Manchinchi Road",
    city: "Lusaka",
    phone: "+260 778 812 175",
    email: "linkmandahill@gmail.com",
    hours: "Mon to Fri 09:00 to 19:00, Sat 09:00 to 18:00, Sun and public holidays 10:00 to 17:00",
    services: ["Prescriptions"],
  },
  {
    id: "mukuba",
    name: "Link Pharmacy Mukuba",
    address: "Stand 6936, Shop 30, Mukuba Mall, Cnr Freedom Way & Chiwala Road",
    city: "Kitwe",
    phone: "+260 778 812 176",
    email: "linkkitwe@gmail.com",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
  {
    id: "pinnacle",
    name: "Link Pharmacy Pinnacle",
    address: "Plot No 2111, Shop 28, Novare Pinnacle Mall, Cnr Chindo Road & Mutandwa Road",
    city: "Lusaka",
    phone: "+260 778 838 717",
    email: "linkpinnacle@gmail.com",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
  {
    id: "woodlands",
    name: "Link Pharmacy Woodlands",
    address: "Plot No 2057, Shop 15, Woodlands Shopping Mall, Chindo Road, Roundabout",
    city: "Lusaka",
    phone: "+260 778 838 718",
    email: "linkwoodlands@gmail.com",
    hours: STANDARD_HOURS,
    services: ["Prescriptions"],
  },
];
