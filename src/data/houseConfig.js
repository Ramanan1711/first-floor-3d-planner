export const initialHouseConfig = {
  wallHeight: 11.25,
  rooms: {
    hall: { name: "Hall", width: 16, depth: 21, x: 0, z: 5, floorColor: "#f3f4f6", floorRoughness: 0.08 },
    staircase: { name: "Staircase & Entry", width: 16, depth: 8, x: 0, z: 19.5, floorColor: "#c9c3bc" },
    masterBedroom: { name: "Master Bedroom", width: 16, depth: 11, x: 0, z: -11, floorColor: "#f3f4f6", floorRoughness: 0.08 },
    masterBath: { name: "Bathroom (Master)", width: 10, depth: 4, x: -3, z: -18.5, floorColor: "#dcd7cf" },
    masterBalcony: { name: "Balcony (Master)", width: 6, depth: 4, x: 5, z: -18.5, floorColor: "#d6d3ce" },
    bedroom2: { name: "Bedroom", width: 11, depth: 16, x: 13.5, z: -8.5, floorColor: "#f3f4f6", floorRoughness: 0.08 },
    bed2Bath: { name: "Bathroom (Bed 2)", width: 10, depth: 4, x: 13, z: -18.5, floorColor: "#dcd7cf" },
    dining: { name: "Dining", width: 11, depth: 9, x: 13.5, z: 4, floorColor: "#f3f4f6", floorRoughness: 0.08 },
    kitchen: { name: "Kitchen", width: 11, depth: 12, x: 13.5, z: 14.5, floorColor: "#3a3d40" }
  },
  furniture: [
    { id: "master-bed", type: "bed", room: "masterBedroom", x: -4.6, z: -12.1, w: 6.5, d: 6, rotation: Math.PI / 2, hasNightstands: true, hasRug: true },
    { id: "master-wardrobe", type: "wardrobe", room: "masterBedroom", x: -1.05, z: -6.4, w: 10.3, d: 1.5, rotation: Math.PI, isLuxuryVanity: true },

    { id: "bed-2", type: "bed", room: "bedroom2", x: 15.9, z: -8.5, w: 6, d: 5.5, rotation: -Math.PI / 2, hasNightstands: true, hasRug: true },
    { id: "bed2-wardrobe", type: "wardrobe", room: "bedroom2", x: 15.3, z: -1.5, w: 7, d: 1.5, rotation: Math.PI, isLuxuryVanity: true },

    { id: "hall-sofa", type: "sofa", room: "hall", x: -3.8, z: 13.7, w: 8.0, d: 3.2, rotation: Math.PI, isUShape: true },
    { id: "hall-coffee-table", type: "coffeeTable", room: "hall", x: -3.8, z: 8.7, w: 3.4, d: 2.2, rotation: 0, hasRug: true },

    { id: "dining-table", type: "table", room: "dining", x: 13.5, z: 4, w: 6, d: 3.4, rotation: 0 },
    { id: "washing-machine", type: "appliance", room: "kitchen", x: 9.5, z: 19.1, w: 2.2, d: 2.1, rotation: Math.PI }
  ]
};
