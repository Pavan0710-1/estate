export const floors = [
  { name:'Ground floor', elevation:0, rooms:[
    {id:'living',name:'Living',x:0,z:0,w:7,d:4,photo:'residence-interior',feature:'Full-height bronze-framed doors open to the pool terrace.'},
    {id:'kitchen',name:'Kitchen',x:7,z:0,w:5,d:4,photo:'kitchen',feature:'The island faces the living room, keeping the outlook open.'},
    {id:'entry',name:'Entry',x:0,z:4,w:5,d:2,photo:'sandstone-editorial',feature:'Deep sandstone walls shelter the approach.'},
    {id:'stair',name:'Stair',x:5,z:4,w:7,d:2,photo:'residence-interior',feature:'The stair connects the social floor with the upper retreat.'},
  ]},
  {name:'Upper floor',elevation:3.3,rooms:[
    {id:'suite',name:'Main suite',x:0,z:0,w:5,d:4,photo:'interior',feature:'A private retreat overlooking the harbour side of the residence.'},
    {id:'study',name:'Study',x:5,z:0,w:3,d:4,photo:'residence-interior',feature:'Bronze-framed glazing admits filtered daylight.'},
    {id:'upper-terrace',name:'Terrace',x:8,z:0,w:4,d:4,photo:'hero',feature:'A recessed terrace overlooks the pool and garden.'},
    {id:'landing',name:'Landing',x:0,z:4,w:8,d:2,photo:'residence-interior',feature:'The landing links the private rooms and the stair.'},
  ]},
];
export const residenceId = 'the-sandstone-house';
export const palettes = {
  floor:[['oak','Smoked oak',0x947255],['stone','Honed travertine',0xc7b69e],['dark','Dark walnut',0x614738]],
  wall:[['lime','Warm limewash',0xdcd0b9],['olive','Olive plaster',0x757961],['chalk','Chalk white',0xe8e3db]],
  cabinet:[['wood','Natural oak',0x8c684c],['green','Olive lacquer',0x525b47],['ink','Charcoal veneer',0x393837]],
  island:[['cream','Cream limestone',0xc7b99e],['bronze','Bronze quartzite',0x9a6d4b],['grey','Silver travertine',0x9b9990]],
};
export const roomPoint = (room, floor) => [room.x+room.w/2-6, floors[floor].elevation+.9, 3-room.z-room.d/2];
