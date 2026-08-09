window.PHCStorage=(()=>{
 const KEY='phcAssessState.v1', DB='phcAssessFiles', STORE='files';
 function blank(){return{networkName:'',criteria:{},components:{},actions:[],reassessmentDate:'',lastSaved:null,theme:'light'}}
 function load(){try{return Object.assign(blank(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){return blank()}}
 let state=load();
 function save(){state.lastSaved=new Date().toISOString();localStorage.setItem(KEY,JSON.stringify(state));return state}
 function reset(){state=blank();save()}
 function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:'id'})};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
 async function putFiles(criterionId,files){const db=await openDB();const tx=db.transaction(STORE,'readwrite');const st=tx.objectStore(STORE);for(const f of files){const id=criterionId+'::'+crypto.randomUUID();st.put({id,criterionId,name:f.name,type:f.type,size:f.size,updatedAt:new Date().toISOString(),blob:f})}return new Promise((res,rej)=>{tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})}
 async function listFiles(criterionId){const db=await openDB();return new Promise((res,rej)=>{const out=[];const req=db.transaction(STORE).objectStore(STORE).openCursor();req.onsuccess=()=>{const cur=req.result;if(!cur)return res(out);if(cur.value.criterionId===criterionId){const {blob,...meta}=cur.value;out.push(meta)}cur.continue()};req.onerror=()=>rej(req.error)})}
 async function deleteFile(id){const db=await openDB();return new Promise((res,rej)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).delete(id);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})}
 return{get state(){return state},setState(s){state=s},save,reset,putFiles,listFiles,deleteFile,blank}
})();