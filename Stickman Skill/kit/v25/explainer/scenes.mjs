import {safe} from './layout.mjs'
export const types=['MECHANICAL_CUTAWAY','EXPLODED_VIEW','MAP_FLYOVER','BATTLE_MAP','TERRITORY_TIMELAPSE','HISTORICAL_DOCUMENT','DATA_COUNTER','TIMELINE','OBJECT_CALLOUT','PRICE_REVEAL','BLUEPRINT_EXPLANATION','DIAGRAM_TRANSITION']
const palette={ink:'#17243b',paper:'#ffebc1',gold:'#ffbb4a',teal:'#158680',red:'#c33637',blue:'#103f60'}
export function config(type,data={},options={}){
 if(!types.includes(type))throw Error('Unknown scene '+type)
 const {camera,safeZone,colors,...rest}=options
 return {type,data,seed:1307,durationSeconds:6,...rest,camera:{zoom:1.17,fov:40,...camera},safeZone:{...safe,...safeZone},palette:{...palette,...colors}}
}
// All copy and example geometry live here, outside the reusable views.
const route={kicker:'PONY EXPRESS   /   1860',title:'Across the West',note:'SCHEMATIC   /   NOT TO SCALE',
 endpoints:['ST. JOSEPH','SACRAMENTO'],route:[[870,693],[724,631],[631,668],[543,622],[477,657],[432,754],[316,732],[224,791],[174,913]]}
const mechanism={steps:['FEED','STAMP','SORT'],kicker:'POSTAL WORKS     /     01',title:'The sorter',teeth:16}
const plan={kicker:'ENGINEERING   /   1860s',title:'Inside a press',note:'SYNCHRONIZED DRIVE',labels:['DRIVE','LINK','DIE']}
const fee={kicker:'PONY EXPRESS   /   1860',title:'The first rate',prefix:'$',value:5,note:'PER HALF OUNCE',footer:'03 APR   /   1860'}
export const library=[
 config(types[0],mechanism,{durationSeconds:8}),
 config(types[1],{...mechanism,title:'Assembly'}),
 config(types[2],route),
 config(types[3],{...route,kicker:'TACTICS   /   EXERCISE',title:'The crossing',endpoints:['NORTH','SOUTH']}),
 config(types[4],{...route,kicker:'SIMULATION   /   01',title:'Shifting borders',endpoints:['EAST','WEST']}),
 config(types[5],{...fee,title:'Postal ledger',note:'SERVICE RECORD'}),
 config(types[6],{...fee,title:'Half ounces',prefix:'',value:12,kicker:'SAMPLE   /   LEDGER',note:'PARCEL WEIGHT'}),
 config(types[7],{...fee,title:'Mail service',items:['1860','1861'],note:'PONY EXPRESS'}),
 config(types[8],{...plan,title:'Drive shaft'}),
 config(types[9],fee),
 config(types[10],plan),
 config(types[11],{...plan,title:'From sketch to ink'})
]
export const selection={machine:0,map:2,blueprint:10,price:9}
