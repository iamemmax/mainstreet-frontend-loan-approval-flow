/**
 * The bank's letterhead, as printed on its headed paper: name and RC number, head office, contacts and the board.
 * Change here when the bank's details or directors change.
 */
export const LETTERHEAD = {
  bank_name: "MAINSTREET MICROFINANCE BANK LTD",
  rc_number: "RC 788565",
  head_office: ["Plot 1686B,", "Oladele Olashore Street,", "Victoria Island, Lagos."],
  email: "info@mainstreetmfb.com",
  website: "www.mainstreetmfb.com",
  phone: "+234 708 383 0241",
  directors: [
    { name: "DR. B. B. DAN-HABU", role: "Chairman" },
    { name: "OLATUNBOSUN BABATUNDE", role: "Director" },
    { name: "OLADAYO AFOLABI", role: "Director" },
    { name: "OLAYINKA ADEBIYI", role: "Director" },
    { name: "HELEN SULE (MRS)", role: "Executive Director" },
    { name: "ADEGOKE ELIJAH ADEGBAMI", role: "MD/CEO" },
  ],
} as const
