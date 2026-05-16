// src/services/api.ts

const BASE_URL = 'http://192.168.6.28:5000'; // 🔁 Replace with your API URL

export interface StoneData {
  id: string;
  name: string;
  weight: string;        // e.g. "2.45 ct"
  shape: string;         // e.g. "Round", "Oval"
  color: string;         // e.g. "D", "E"
  clarity: string;       // e.g. "VS1", "VVS2"
  cut: string;           // e.g. "Excellent"
  polish: string;
  symmetry: string;
  fluorescence: string;
  origin: string;
  price: string;
  certificate: string;
  lab: string;           // e.g. "GIA", "IGI"
  measurements: string;  // e.g. "6.40 x 6.43 x 3.90"
  imageUrl?: string;
}

export const fetchStoneById = async (stoneId: string): Promise<StoneData> => {
  try {
    console.log(`${BASE_URL}/api/items/get/inStackItems/${stoneId}`)
    const response = await fetch(`${BASE_URL}/api/items/get/inStackItems/${stoneId}`, {
      method: 'GET',           // Change to 'GET' if your API uses GET
      // headers: {
      //   'Content-Type': 'application/json',
      //   'Authorization': 'Bearer YOUR_TOKEN', // Add your auth if needed
      // },
      // body: JSON.stringify({ stone_id: stoneId }),
    });

    console.log('respose',response)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data?.data; // Adjust based on your API response structure
  } catch (error) {
    throw new Error(`Failed to fetch stone data: ${error}`);
  }
};