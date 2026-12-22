const savedPhotos=JSON.parse(localStorage.getItem('shreeNathRoomPhotos')||'{}');

const rooms=[
  {name:'Single Bed Room',type:'Single Bed Room',price:1000,meta:'1 Guest · 1 Single Bed',image:'',photo:savedPhotos.single||'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=85',available:8},
  {name:'Double Bed Room',type:'Double Bed Room',price:1500,meta:'2 Guests · 1 Double Bed',image:' family',photo:savedPhotos.double||'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=85',available:6},
  {name:'Four Bed Room',type:'Four Bed Room',price:2200,meta:'4 Guests · 4 Beds',image:' premium',photo:savedPhotos.four||'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=85',available:4}
];

const roomGrid=document.querySelector('#roomGrid');
roomGrid.innerHTML=rooms.map(room=>`<article class="room-card">
  <div class="room-image${room.image}">${room.photo?`<img src="${room.photo}" alt="${room.name} at Hotel Shree Nath Palace">`:''}</div>
  <div class="room-content">
    <h3>${room.name}</h3>
    <p class="room-meta">${room.meta}</p>
    <div class="room-bottom"><div class="price">₹${room.price.toLocaleString('en-IN')} <small>/ night</small></div><button class="text-btn room-book" data-room="${room.type}">View & Book</button></div>
  </div>
</article>`).join('');

const today=new Date();
const tomorrow=new Date(today);tomorrow.setDate(today.getDate()+1);
const formatDate=d=>d.toISOString().split('T')[0];
const checkin=document.querySelector('#checkin'),checkout=document.querySelector('#checkout');
checkin.min=formatDate(today);checkout.min=formatDate(tomorrow);
checkin.value=formatDate(today);checkout.value=formatDate(tomorrow);

document.querySelectorAll('[data-scroll-booking]').forEach(button=>button.addEventListener('click',()=>document.querySelector('#gallery').scrollIntoView({behavior:'smooth'})));
document.querySelector('#menuBtn').addEventListener('click',e=>{const links=document.querySelector('#navLinks');links.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',links.classList.contains('open'));});

document.querySelector('#searchForm').addEventListener('submit',e=>{
  e.preventDefault();
  const inDate=checkin.value,outDate=checkout.value;
  if(outDate<=inDate){alert('Check-out date check-in date ke baad honi chahiye.');return}
  document.querySelector('#gallery').scrollIntoView({behavior:'smooth'});
  document.querySelector('[name="checkin"]').value=inDate;
  document.querySelector('[name="checkout"]').value=outDate;
});

document.querySelectorAll('.room-book').forEach(button=>button.addEventListener('click',()=>{
  document.querySelector('#roomType').value=button.dataset.room;
  document.querySelector('[name="checkin"]').value=checkin.value;
  document.querySelector('[name="checkout"]').value=checkout.value;
  document.querySelector('#gallery').scrollIntoView({behavior:'smooth'});
}));

const getBookings=()=>JSON.parse(localStorage.getItem('shreeNathBookings')||'[]');
const saveBookings=bookings=>localStorage.setItem('shreeNathBookings',JSON.stringify(bookings));

const supabaseConfig=window.SUPABASE_CONFIG||{};
const hotelSupabase=supabaseConfig.url&&supabaseConfig.anonKey&&window.supabase
  ?window.supabase.createClient(supabaseConfig.url,supabaseConfig.anonKey)
  :null;

async function saveBookingToSupabase(booking){
  if(!hotelSupabase)return false;
  const {error}=await hotelSupabase.from('bookings').insert({
    external_id:`SN${String(booking.id).slice(-6)}`,
    guest_name:booking.name,
    phone:booking.phone,
    checkin:booking.checkin,
    checkout:booking.checkout,
    room_type:booking.roomType,
    guests:booking.guests,
    special_request:booking.request||'',
    status:'Pending'
  });
  return !error;
}

const bookingDialog=document.querySelector('#bookingDialog');
document.querySelector('#dialogClose').addEventListener('click',()=>bookingDialog.close());
document.querySelector('#bookingForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.currentTarget));
  if(data.checkout<=data.checkin){alert('Check-out date check-in date ke baad honi chahiye.');return}
  const phone=data.phone.replace(/\D/g,'');
  if(phone.length<10){alert('Kripya valid 10-digit phone number dalein.');return}
  const booking={id:Date.now(),created:new Date().toISOString(),name:data.name,phone:data.phone,checkin:data.checkin,checkout:data.checkout,roomType:data.roomType,guests:data.guests,request:data.request,status:'Pending'};
  saveBookings([booking,...getBookings()]);
  await saveBookingToSupabase(booking);
  const requestId=`SN${String(booking.id).slice(-6)}`;
  const whatsappMessage=`New Room Booking Request%0A%0ARequest ID: ${requestId}%0AName: ${encodeURIComponent(data.name)}%0APhone: ${encodeURIComponent(data.phone)}%0ACheck-in: ${data.checkin}%0ACheck-out: ${data.checkout}%0ARoom: ${encodeURIComponent(data.roomType)}%0AGuests: ${data.guests}%0ASpecial Request: ${encodeURIComponent(data.request || 'None')}`;
  const whatsappUrl=`https://wa.me/919617180081?text=${whatsappMessage}`;
  document.querySelector('#dialogContent').innerHTML=`<p class="eyebrow green">REQUEST RECEIVED</p><h2>Thank you, ${data.name}</h2><p>Hamari team aapke stay ki availability confirm karne ke liye jald contact karegi.</p><p><strong>Request ID:</strong> ${requestId}</p><a class="btn btn-gold full-width" style="display:inline-block;text-align:center;margin-top:10px;text-decoration:none" href="${whatsappUrl}" target="_blank">Send Details on WhatsApp</a>`;
  bookingDialog.showModal();e.currentTarget.reset();
  window.open(whatsappUrl,'_blank','noopener,noreferrer');
});

const staffDialog=document.querySelector('#staffDialog');
document.querySelector('#staffBtn').addEventListener('click',()=>{renderStaff();staffDialog.showModal();});
document.querySelector('#staffClose').addEventListener('click',()=>staffDialog.close());

if(document.querySelector('#staffLoginForm')){
  document.querySelector('#staffLoginForm').addEventListener('submit',async e=>{
    e.preventDefault();
    const message=document.querySelector('#staffLoginMessage');
    if(!hotelSupabase){message.textContent='Supabase configuration baaki hai.';return}
    const data=Object.fromEntries(new FormData(e.currentTarget));
    const {error}=await hotelSupabase.auth.signInWithPassword({email:data.email,password:data.password});
    if(error){message.textContent='Invalid staff email or password.';return}
    message.textContent='Login successful.';
    document.querySelector('#staffLoginForm').style.display='none';
    renderStaff();
  });
}

async function renderStaff(){
  let bookings=getBookings();
  if(hotelSupabase){
    const {data:{session}}=await hotelSupabase.auth.getSession();
    if(session){
      const {data}=await hotelSupabase.from('bookings').select('*').order('created_at',{ascending:false});
      if(data)bookings=data.map(b=>({id:b.external_id,name:b.guest_name,phone:b.phone,checkin:b.checkin,checkout:b.checkout,roomType:b.room_type,guests:b.guests,request:b.special_request,status:b.status,supabaseId:b.id}));
    }
  }
  document.querySelector('#staffTable').innerHTML=bookings.length?bookings.map(b=>`<tr><td><strong>${b.name}</strong><br>${b.phone}</td><td>${b.checkin}<br>to ${b.checkout}</td><td>${b.roomType}</td><td>${b.guests}</td><td><span class="status ${String(b.status).toLowerCase()}">${b.status}</span></td><td><select class="status-select" data-id="${b.supabaseId||b.id}"><option ${b.status==='Pending'?'selected':''}>Pending</option><option ${b.status==='Confirmed'?'selected':''}>Confirmed</option><option ${b.status==='Cancelled'?'selected':''}>Cancelled</option></select></td></tr>`).join(''):`<tr><td colspan="6">Abhi koi booking request nahi hai.</td></tr>`;
  document.querySelectorAll('.status-select').forEach(select=>select.addEventListener('change',async()=>{
    if(hotelSupabase&&String(select.dataset.id).length&&/^\d+$/.test(select.dataset.id)){await hotelSupabase.from('bookings').update({status:select.value}).eq('id',Number(select.dataset.id));}
    const list=getBookings();const item=list.find(x=>String(x.id).endsWith(String(select.dataset.id).slice(-6)));if(item){item.status=select.value;saveBookings(list)}
    renderStaff();
  }));
}

document.querySelector('#exportBtn').addEventListener('click',()=>{
  const bookings=getBookings();if(!bookings.length){alert('Export karne ke liye koi booking nahi hai.');return}
  const headers=['Request ID','Name','Phone','Check-in','Check-out','Room','Guests','Status'];
  const rows=bookings.map(b=>[`SN${String(b.id).slice(-6)}`,b.name,b.phone,b.checkin,b.checkout,b.roomType,b.guests,b.status]);
  const csv=[headers,...rows].map(row=>row.map(value=>`"${String(value).replaceAll('"','""')}"`).join(',')).join('\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=url;link.download='shree-nath-bookings.csv';link.click();URL.revokeObjectURL(url);
});
