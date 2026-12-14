import React, { useEffect, useState } from "react";
import { Alert, AppState, Linking, Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import * as TaskManager from "expo-task-manager";
import * as SecureStore from "expo-secure-store";

const API_URL = "https://fkpeczcixrlmvxmymkaz.supabase.co/functions/v1/goa-trip-api";
const API_KEY = "sb_publishable_yqc3qRMPPv8N6-mbfOpl-Q_Aunyfkmo";
const TASK = "goa-background-location-v1";
const KEYS = { pin:"goa_tracker_pin", name:"goa_tracker_name", device:"goa_tracker_device" };

async function getStored(){const [pin,name,device]=await Promise.all([SecureStore.getItemAsync(KEYS.pin),SecureStore.getItemAsync(KEYS.name),SecureStore.getItemAsync(KEYS.device)]);return {pin,name,device};}
async function callApi(action, extra={}) {
  const {pin,name}=await getStored();
  if(!pin||!name) throw new Error("Set up your group name and PIN first.");
  const response=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json","apikey":API_KEY},body:JSON.stringify({action,pin,editor:name,...extra})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(data.error||"Server request failed ("+response.status+")");
  return data;
}
async function deviceId(){let id=await SecureStore.getItemAsync(KEYS.device);if(!id){id="xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)});await SecureStore.setItemAsync(KEYS.device,id);}return id;}

TaskManager.defineTask(TASK, async ({data,error})=>{
  if(error||!data?.locations?.length)return;
  try{
    const loc=data.locations[data.locations.length-1], id=await deviceId();
    const {pin,name}=await getStored(); if(!pin||!name)return;
    const response=await fetch(API_URL,{method:"POST",headers:{"Content-Type":"application/json","apikey":API_KEY},body:JSON.stringify({action:"share_location",pin,editor:name,device_id:id,latitude:loc.coords.latitude,longitude:loc.coords.longitude,accuracy_m:loc.coords.accuracy})});
    if(!response.ok){const body=await response.text();console.warn("Location upload failed",response.status,body.slice(0,160));}
  }catch(e){console.warn("Background location sync failed",String(e));}
});

export default function App(){
 const [name,setName]=useState(""),[pin,setPin]=useState(""),[configured,setConfigured]=useState(false),[sharing,setSharing]=useState(false),[members,setMembers]=useState([]),[status,setStatus]=useState("Location sharing is off."),[busy,setBusy]=useState(false),[region,setRegion]=useState({latitude:15.4909,longitude:73.8278,latitudeDelta:0.8,longitudeDelta:0.8});
 useEffect(()=>{(async()=>{const v=await getStored();if(v.name&&v.pin){setName(v.name);setPin(v.pin);setConfigured(true);}setSharing(await Location.hasStartedLocationUpdatesAsync(TASK).catch(()=>false));})()},[]);
 useEffect(()=>{if(!configured)return;refresh();const t=setInterval(refresh,15000);return()=>clearInterval(t)},[configured]);
 async function save(){if(!name.trim()||!/^[0-9]{4}$/.test(pin))return Alert.alert("Check details","Enter a display name and the existing 4-digit group PIN.");setBusy(true);try{await SecureStore.setItemAsync(KEYS.name,name.trim());await SecureStore.setItemAsync(KEYS.pin,pin);await deviceId();await callApi("list_locations");setConfigured(true);setStatus("Group PIN verified. Ready to share.");}catch(e){setStatus(e.message);}finally{setBusy(false)}}
 async function refresh(){try{const r=await callApi("list_locations");const rows=r.data||[];setMembers(rows);if(rows.length){const latest=rows[0];setRegion(x=>({...x,latitude:latest.latitude,longitude:latest.longitude}));}}catch(e){setStatus("Could not refresh: "+e.message)}}
 async function start(){setBusy(true);try{
   const fg=await Location.requestForegroundPermissionsAsync();if(fg.status!=="granted")throw new Error("Allow location while using the app first.");
   const bg=await Location.requestBackgroundPermissionsAsync();if(bg.status!=="granted")throw new Error("Background / Always location permission is required. Enable it in Settings to continue.");
   if(Platform.OS==="android"){const n=await Location.hasServicesEnabledAsync();if(!n)throw new Error("Turn on device location services.");}
   await deviceId();
   await Location.startLocationUpdatesAsync(TASK,{
     accuracy:Location.Accuracy.Balanced,timeInterval:30000,distanceInterval:25,pausesUpdatesAutomatically:false,
     activityType:Location.ActivityType.AutomotiveNavigation,showsBackgroundLocationIndicator:true,
     foregroundService:{notificationTitle:"Goa group location sharing is on",notificationBody:"Your opted-in location is being shared. Open the app to stop.",killServiceOnDestroy:false}
   });
   setSharing(true);setStatus("Sharing started. Keep location permission enabled; updates depend on OS, GPS and network.");await refresh();
 }catch(e){setStatus(e.message);Alert.alert("Could not start sharing",e.message)}finally{setBusy(false)}}
 async function stop(){setBusy(true);try{if(await Location.hasStartedLocationUpdatesAsync(TASK))await Location.stopLocationUpdatesAsync(TASK);const id=await deviceId();await callApi("stop_location",{device_id:id});setSharing(false);setStatus("Sharing stopped and your current location removed from the group.");await refresh()}catch(e){setStatus("Stopped locally; server cleanup may need internet: "+e.message);setSharing(false)}finally{setBusy(false)}}
 async function logout(){if(sharing)await stop();await Promise.all([SecureStore.deleteItemAsync(KEYS.pin),SecureStore.deleteItemAsync(KEYS.name)]);setConfigured(false);setPin("");setName("");}
 return <SafeAreaView style={s.root}><StatusBar barStyle="dark-content"/><ScrollView contentContainerStyle={s.content}>
  <Text style={s.brand}>🌴 GOA FRIENDS</Text><Text style={s.title}>Live trip tracker</Text><Text style={s.sub}>Background location sharing for your six-person trip group.</Text>
  {!configured?<View style={s.card}><Text style={s.h}>Join your trip group</Text><Text style={s.label}>Display name</Text><TextInput value={name} onChangeText={setName} placeholder="Your name" style={s.input} maxLength={48}/><Text style={s.label}>Existing group PIN</Text><TextInput value={pin} onChangeText={setPin} placeholder="4-digit PIN" keyboardType="number-pad" secureTextEntry maxLength={4} style={s.input}/><TouchableOpacity style={s.primary} disabled={busy} onPress={save}><Text style={s.btnText}>{busy?"Checking…":"Verify and continue"}</Text></TouchableOpacity></View>:
  <><View style={s.card}><Text style={s.h}>Your sharing controls</Text><Text style={s.status}>{sharing?"🟢 Sharing is ON":"⚪ Sharing is OFF"}</Text><Text style={s.sub}>{status}</Text><TouchableOpacity disabled={busy||sharing} style={[s.primary,sharing&&s.disabled]} onPress={start}><Text style={s.btnText}>{busy?"Please wait…":"Start background sharing"}</Text></TouchableOpacity><TouchableOpacity disabled={busy||!sharing} style={[s.stop,(!sharing||busy)&&s.disabled]} onPress={stop}><Text style={s.btnText}>Stop sharing</Text></TouchableOpacity><TouchableOpacity onPress={refresh} style={s.secondary}><Text style={s.secondaryText}>Refresh group map</Text></TouchableOpacity><TouchableOpacity onPress={logout}><Text style={s.link}>Change group / sign out</Text></TouchableOpacity></View>
  <View style={s.card}><View style={s.row}><Text style={s.h}>Friends on the map</Text><Text style={s.count}>{members.length} sharing</Text></View><MapView style={s.map} region={region} onRegionChangeComplete={setRegion}>
   {members.map(m=><Marker key={m.device_id} coordinate={{latitude:m.latitude,longitude:m.longitude}} title={m.display_name} description={"Updated "+new Date(m.updated_at).toLocaleTimeString()+" · accuracy ±"+Math.round(m.accuracy_m||0)+" m"}/>)}
  </MapView>{members.map(m=>{const age=Math.max(0,Math.round((Date.now()-new Date(m.updated_at).getTime())/1000));return <View key={m.device_id} style={s.member}><Text style={s.memberName}>📍 {m.display_name}</Text><Text style={s.sub}>{age>90?"⚠️ Stale": "Last update "+age+" sec ago"} · ±{Math.round(m.accuracy_m||0)} m</Text></View>})}</View></>}
  <Text style={s.privacy}>Location is shared only after you opt in. Stop sharing any time. GPS delivery is controlled by iOS / Android and may pause due to force-quit, battery restrictions, weak GPS or network outages.</Text>
 </ScrollView></SafeAreaView>
}
const s=StyleSheet.create({root:{flex:1,backgroundColor:"#f4f7f4"},content:{padding:18,paddingBottom:42},brand:{fontSize:13,fontWeight:"800",letterSpacing:2,color:"#28705c",marginTop:14},title:{fontSize:30,fontWeight:"800",color:"#162c25",marginTop:8},sub:{fontSize:13,color:"#66766e",lineHeight:19,marginTop:5},card:{backgroundColor:"#fff",borderRadius:18,padding:16,marginTop:18,borderWidth:1,borderColor:"#e1e9e3"},h:{fontSize:18,fontWeight:"800",color:"#20392e",marginBottom:12},label:{fontSize:13,fontWeight:"700",color:"#506158",marginTop:10,marginBottom:6},input:{backgroundColor:"#f5f8f5",borderWidth:1,borderColor:"#dce6de",borderRadius:10,padding:12,color:"#172b23"},primary:{backgroundColor:"#17664e",padding:14,borderRadius:12,alignItems:"center",marginTop:14},stop:{backgroundColor:"#a93832",padding:14,borderRadius:12,alignItems:"center",marginTop:9},disabled:{opacity:.45},btnText:{color:"#fff",fontWeight:"800"},secondary:{padding:12,alignItems:"center",marginTop:5},secondaryText:{color:"#17664e",fontWeight:"700"},link:{color:"#526d60",textAlign:"center",padding:10},status:{fontSize:16,fontWeight:"800",color:"#1b5b42"},row:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},count:{color:"#17664e",fontWeight:"800"},map:{height:330,borderRadius:12,marginTop:4},member:{borderTopWidth:1,borderColor:"#edf0ed",paddingVertical:10},memberName:{fontWeight:"700",color:"#263a30"},privacy:{fontSize:11,color:"#748078",lineHeight:17,marginTop:18}});
