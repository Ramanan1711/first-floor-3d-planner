export const initialHouseConfig = {
  wallHeight: 10,
  rooms: {
    hall: { name: "Hall", width: 16, depth: 21, x: 0, z: 5, floorColor: "#e8dfd5" },
    staircase: { name: "Staircase & Entry", width: 16, depth: 6, x: 0, z: 18.5, floorColor: "#c9c3bc" },
    masterBedroom: { name: "Master Bedroom", width: 16, depth: 11, x: 0, z: -11, floorColor: "#b88b5a" },
    masterBalcony: { name: "Balcony (Master)", width: 5, depth: 5, x: -5.5, z: -19, floorColor: "#d6d3ce" },
    masterBath: { name: "Bathroom (Master)", width: 11, depth: 5, x: 2.5, z: -19, floorColor: "#dcd7cf" },
    bedroom2: { name: "Bedroom", width: 11, depth: 16, x: 13.5, z: -8.5, floorColor: "#b88b5a" },
    bed2Bath: { name: "Bathroom (Bed 2)", width: 7, depth: 5, x: 11.5, z: -19, floorColor: "#dcd7cf" },
    bed2Balcony: { name: "Balcony (Bed 2)", width: 4, depth: 5, x: 17, z: -19, floorColor: "#d6d3ce" },
    dining: { name: "Dining", width: 11, depth: 10, x: 13.5, z: 4.5, floorColor: "#e8dfd5" },
    kitchen: { name: "Kitchen", width: 11, depth: 15, x: 13.5, z: 17, floorColor: "#3a3d40" }
  },
  furniture: [
    { id: "master-bed", type: "bed", room: "masterBedroom", x: -4.6, z: -12.1, w: 6.5, d: 6, rotation: Math.PI / 2, hasNightstands: true, hasRug: true },
    { id: "master-wardrobe", type: "wardrobe", room: "masterBedroom", x: -1.05, z: -6.4, w: 10.3, d: 1.5, rotation: Math.PI, isLuxuryVanity: true },

    { id: "bed-2", type: "bed", room: "bedroom2", x: 15.9, z: -8.5, w: 6, d: 5.5, rotation: -Math.PI / 2, hasNightstands: true, hasRug: true },
    { id: "bed2-armchair", type: "armchair", room: "bedroom2", x: 13.45, z: -15.0, w: 2.3, d: 2.3, rotation: 0 },
    { id: "bed2-study-desk", type: "studyDesk", room: "bedroom2", x: 10.2, z: -11.5, w: 3.6, d: 1.8, rotation: Math.PI / 2 },
    { id: "bed2-wardrobe", type: "wardrobe", room: "bedroom2", x: 15.3, z: -1.5, w: 7, d: 1.5, rotation: Math.PI, isLuxuryVanity: true },

    { id: "hall-sofa", type: "sofa", room: "hall", x: -2.0, z: 13.7, w: 11.5, d: 3.2, rotation: Math.PI, isUShape: true },
    { id: "hall-coffee-table", type: "coffeeTable", room: "hall", x: -2.0, z: 8.7, w: 4.0, d: 2.4, rotation: 0, hasRug: true },

    { id: "dining-table", type: "table", room: "dining", x: 13.5, z: 4.5, w: 6, d: 3.4, rotation: 0 },
    { id: "washing-machine", type: "appliance", room: "kitchen", x: 9.5, z: 23.1, w: 2.2, d: 2.1, rotation: Math.PI }
  ]
};
