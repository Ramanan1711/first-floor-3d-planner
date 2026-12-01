export const initialHouseConfig = {
  wallHeight: 10,
  rooms: {
    hall: { name: "Hall", width: 16, depth: 21, x: 0, z: 5, floorColor: "#e8dfd5" },
    staircase: { name: "Staircase & Entry", width: 16, depth: 6, x: 0, z: 18.5, floorColor: "#c9c3bc" },
    masterBedroom: { name: "Master Bedroom", width: 16, depth: 11, x: 0, z: -11, floorColor: "#b88b5a" },
    masterBalcony: { name: "Balcony (Master)", width: 5, depth: 8, x: -5.5, z: -20.5, floorColor: "#d6d3ce" },
    masterBath: { name: "Bathroom (Master)", width: 5, depth: 8, x: 1.5, z: -20.5, floorColor: "#dcd7cf" },
    bedroom2: { name: "Bedroom", width: 11, depth: 16, x: 13.5, z: -8.5, floorColor: "#b88b5a" },
    bed2Bath: { name: "Bathroom (Bed 2)", width: 5, depth: 7, x: 10.5, z: -20, floorColor: "#dcd7cf" },
    bed2Balcony: { name: "Balcony (Bed 2)", width: 5, depth: 4, x: 16.5, z: -18.5, floorColor: "#d6d3ce" },
    dining: { name: "Dining", width: 11, depth: 10, x: 13.5, z: 4.5, floorColor: "#e8dfd5" },
    kitchen: { name: "Kitchen", width: 11, depth: 15, x: 13.5, z: 17, floorColor: "#3a3d40" }
  },
  furniture: [
    { id: "master-bed", type: "bed", room: "masterBedroom", x: -4.5, z: -11, w: 6.5, d: 6, rotation: 0 },
    { id: "bed-2", type: "bed", room: "bedroom2", x: 15.5, z: -8.5, w: 6, d: 5.5, rotation: Math.PI },
    { id: "hall-sofa", type: "sofa", room: "hall", x: -2, z: 9, w: 8, d: 3.5, rotation: 0 },
    { id: "dining-table", type: "table", room: "dining", x: 13.5, z: 4.5, w: 6, d: 3.5, rotation: 0 },
    { id: "washing-machine", type: "appliance", room: "kitchen", x: 17.5, z: 22.5, w: 2.2, d: 2.2, rotation: 0 }
  ]
};
