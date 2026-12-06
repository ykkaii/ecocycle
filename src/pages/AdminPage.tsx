import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Wallet, ShoppingBag, CreditCard, CheckCircle2, Trash2, Search, RefreshCw, LayoutDashboard, Users, Package, Boxes, History, List, MessageSquare } from 'lucide-react';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { getPlatformFinanceSummary } from '../lib/adminFinance';
import { getOrders } from '../lib/orders';
import { formatPrice } from '../utils/format';
import { ROLE_LABELS } from '../lib/roles';
import type { UserRole } from '../types';
import { PRODUCT_CATEGORIES, RAW_MATERIAL_TYPES } from '../utils/constants';
type Row = Record<string, any>;
const tables = ['profiles','raw_materials','products','recycling_requests','recycling_points','moderation_history','platform_categories','platform_feedback'] as const;
export const AdminPage = () => {
 const {profile, user, loading} = useAuth();
 const [finance,setFinance] = useState(getPlatformFinanceSummary);
 const [rows,setRows] = useState<Record<string,Row[]>>({});
 const [error,setError] = useState('');
 const [busy,setBusy] = useState(false);
 const [loadingData,setLoadingData] = useState(false);
 const [notice,setNotice] = useState('');
 const [search,setSearch] = useState('');
 const [statusFilter,setStatusFilter] = useState('all');
 const [deleteTarget,setDeleteTarget] = useState<{table:string; row:Row}|null>(null);
 const [tab,setTab] = useState('analytics');
 const [category,setCategory] = useState('');
 const [categoryKind,setCategoryKind] = useState('raw');
 const load = async () => {
  setLoadingData(true);
  const results = await Promise.all(tables.map(async t => {
   const all:Row[]=[]; for(let offset=0;;offset+=500){
    const result=await supabase.from(t).select('*').order('id').range(offset,offset+499);
    if(result.error) return {data:all,error:result.error};
    all.push(...(result.data??[])); if((result.data??[]).length<500) return {data:all,error:null};
   }
  }));
  setLoadingData(false);
  setRows(Object.fromEntries(tables.map((t,i)=>[t,results[i].data ?? []])));
  setError(results.map((r,i)=>r.error ? `${tables[i]}: ${r.error.message}` : '').filter(Boolean).join('; '));
 };
 useEffect(()=>{ if(profile?.role==='admin') void load(); },[profile?.role]);
 useEffect(()=>{ const refresh=()=>setFinance(getPlatformFinanceSummary()); window.addEventListener('ecocycle-order-update',refresh);window.addEventListener('ecocycle-finance-update',refresh);window.addEventListener('storage',refresh);return()=>{window.removeEventListener('ecocycle-order-update',refresh);window.removeEventListener('ecocycle-finance-update',refresh);window.removeEventListener('storage',refresh);};},[]);
 const perform = async (action:()=>PromiseLike<{error:any}>, message:string) => {
  setBusy(true);setError('');setNotice('');
  try {const result=await action();if(result.error) throw result.error; await load();setNotice(message);return true;}
  catch(e:any){setError(e.message??'Не удалось выполнить действие');return false;}finally{setBusy(false);}
 };
 const change = (table:string,id:string,patch:Row) => perform(()=>supabase.from(table).update(patch).eq('id',id).select('id').single(),'Изменения сохранены');
 const moderate = (table:string,id:string,status:string)=>perform(()=>supabase.rpc('ecocycle_moderate',{target_table:table,target_id:id,new_status:status,reason_text:null}),'Статус объявления изменён');
 const remove = async()=>{if(!deleteTarget)return;const {table,row}=deleteTarget; if(await perform(()=>supabase.rpc('ecocycle_delete_listing',{target_table:table,target_id:String(row.id)}),'Объявление удалено'))setDeleteTarget(null);};
 const data=(t:string)=>rows[t]??[];
 const orders=getOrders();
 const matches=(r:Row)=>[r.title,r.name,r.email,r.company,r.location,r.type,r.category,r.body,r.id].some(v=>String(v??'').toLowerCase().includes(search.trim().toLowerCase()));
 const listingTable=tab==='raw'?'raw_materials':'products';
 const statusNames:Record<string,string>={approved:'Опубликовано',pending:'На модерации',rejected:'Отклонено',hidden:'Скрыто',deleted:'Удалено'};
 const sections=[['analytics','Обзор',LayoutDashboard],['raw','Сырьё',Boxes],['products','Продукция',Package],['users','Пользователи',Users],['history','История',History],['categories','Справочники',List],['feedback','Отзывы и жалобы',MessageSquare]] as const;
 const btn='px-3 py-2 rounded-lg border border-[#DDE5D8] bg-white hover:bg-[#EAF3D7] text-sm';
 if(loading) return <p className="p-8">Загрузка...</p>;
 if(!user) return <Navigate to="/login" replace/>;
 if(profile?.role!=='admin') return <p className="p-8">Доступ запрещён</p>;
 return <main className="ecocycle-admin max-w-[1440px] mx-auto p-4 md:p-8"><header className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs uppercase tracking-widest text-[#788B4A]">EcoCycle / Управление</p><h1 className="text-3xl font-bold text-[#173F35]">Панель администратора</h1><p className="text-sm text-[#65756F]">Каталоги, пользователи и аналитика платформы</p></div><button disabled={busy||loadingData} className={btn+' admin-glass flex gap-2 items-center'} onClick={load}><RefreshCw size={16}/> {loadingData?'Загрузка…':'Обновить данные'}</button></header>
 <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]"><aside><nav className="flex lg:flex-col flex-wrap gap-2 admin-glass rounded-2xl border p-3 lg:sticky lg:top-24">{sections.map(([id,label,Icon])=><button key={id} className={'flex items-center gap-2 px-3 py-3 rounded-xl text-sm text-left '+(tab===id?'bg-[#173F35] text-white':'hover:bg-[#EAF3D7] text-[#173F35]')} onClick={()=>{setTab(id);setSearch('');setStatusFilter('all');}}><Icon size={18}/>{label}{(id==='raw'||id==='products')&&<span className="ml-auto text-xs">{data(id==='raw'?'raw_materials':'products').length}</span>}</button>)}</nav></aside><div className="min-w-0 space-y-4">
 {error&&<div role="alert" className="rounded-xl bg-red-50 border border-red-200 p-3 text-red-800 break-words">{error}</div>}{notice&&<div role="status" className="rounded-xl bg-green-50 p-3 text-green-800">{notice}</div>}
 {loadingData&&<p role="status" className="text-sm text-[#65756F]">Обновляем данные из Supabase…</p>}
 {['raw','products','users','feedback'].includes(tab)&&<div className="admin-glass flex flex-wrap gap-2 items-center rounded-xl border p-3"><Search size={18}/><input aria-label="Поиск" className="flex-1 min-w-[150px] p-2 outline-none" placeholder="Поиск по названию, имени или ID" value={search} onChange={e=>setSearch(e.target.value)}/>{['raw','products'].includes(tab)&&<select className={btn} value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="all">Все статусы</option>{Object.entries(statusNames).filter(([k])=>k!=='deleted').map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>}</div>}
 {tab==='analytics'&&<>
      {/* Финансы платформы — демонстрационные данные localStorage */}
      <section className="admin-glass mb-6 rounded-[24px] border p-4 md:mb-8 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#173F35]">Доход платформы</h2>
            <p className="mt-1 text-xs text-[#65756F]">Комиссии с оплаченных сделок и платные тарифы</p>
          </div>
          <Badge variant="sage">Демо-отчёт</Badge>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Общий доход', value: formatPrice(finance.totalRevenue), icon: Wallet },
            { label: 'Комиссия с продаж', value: formatPrice(finance.salesCommission), icon: ShoppingBag },
            { label: 'Доход от подписок', value: formatPrice(finance.subscriptionRevenue), icon: CreditCard },
            { label: 'Активные подписки', value: String(finance.activeSubscriptions), icon: CheckCircle2 },
          ].map((metric) => (
            <div key={metric.label} className="admin-glass rounded-2xl border p-4">
              <metric.icon className="mb-3 h-4 w-4 text-[#788B4A]" />
              <p className="text-xl font-bold tracking-tight text-[#173F35]">{metric.value}</p>
              <p className="mt-1 text-xs text-[#65756F]">{metric.label}</p>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#65756F]">
          <span>Оплаченных сделок: <strong className="text-[#173F35]">{finance.paidOrders}</strong></span>
          <span>Платных активаций: <strong className="text-[#173F35]">{finance.subscriptionPayments.length}</strong></span>
        </div>
        <p className="mt-3 border-t border-[#DDE5D8] pt-3 text-[11px] leading-5 text-[#78847F]">
          Данные демонстрационные и хранятся в localStorage текущего браузера. Реальные платежи, общая статистика пользователей и вывод средств требуют серверного учёта и подключения платёжного провайдера.
        </p>
      </section>


 <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{[['Пользователи',data('profiles').length],['Сырьё',data('raw_materials').length],['Продукция',data('products').length],['Сделки (демо)',orders.length],['Пункты приёма',data('recycling_points').length],['Заявки на переработку',data('recycling_requests').length],['Переработано, кг',data('recycling_requests').filter(r=>r.status==='completed').reduce((n,r)=>n+Number(r.volume),0)],['Оборот (демо)',formatPrice(orders.filter(o=>o.status!=='created').reduce((n,o)=>n+o.subtotal,0))]].map(([label,value])=><div key={label} className="admin-glass rounded-xl border p-4"><strong className="text-2xl">{value}</strong><p>{label}</p></div>)}</div>
 <section className="admin-glass p-4 rounded-xl border"><h2 className="font-bold">Отчёт по категориям</h2>{(['raw_materials','products'] as const).map(t=>Object.entries(t==='raw_materials'?RAW_MATERIAL_TYPES:PRODUCT_CATEGORIES).map(([key,label])=><p key={key} className="flex justify-between py-2 border-b border-line">{String(label)} <strong>{data(t).filter(r=>r[t==='raw_materials'?'type':'category']===key).length}</strong></p>))}<button className={btn} onClick={()=>{const lines=['Категория;Объявления',...(['raw_materials','products'] as const).flatMap(t=>Object.entries(t==='raw_materials'?RAW_MATERIAL_TYPES:PRODUCT_CATEGORIES).map(([key,label])=>`${label};${data(t).filter(r=>r[t==='raw_materials'?'type':'category']===key).length}`))];const url=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\n')],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='categories.csv';a.click();URL.revokeObjectURL(url);}}>Скачать CSV</button></section>
 <section className="admin-glass p-4 rounded-xl border"><h2 className="font-bold">Пользователи по ролям</h2>{Object.entries(ROLE_LABELS).map(([k,v])=><p key={k}>{v}: {data('profiles').filter(r=>r.role===k).length}</p>)}<h2 className="font-bold mt-4">Платные подписки (демо)</h2>{finance.subscriptionPayments.map(p=><p key={p.id}>{p.planName} · {formatPrice(p.amount)} · {new Date(p.createdAt).toLocaleDateString('ru-RU')}</p>)}</section></>}
 {['raw','products'].includes(tab)&&<section className="admin-glass rounded-2xl border overflow-hidden"><div className="p-4 border-b"><h2 className="font-bold text-lg">{tab==='raw'?'Каталог сырья':'Каталог продукции'}</h2><p className="text-sm text-[#65756F]">Удаление без указания причины. Действие записывается в историю.</p></div><div className="overflow-x-auto"><table className="w-full text-sm text-left"><thead className="bg-[#F3F6EC]"><tr>{['Объявление','Цена','Статус','Действия'].map(v=><th key={v} className="p-3">{v}</th>)}</tr></thead><tbody>{data(listingTable).filter(r=>matches(r)&&(statusFilter==='all'||(r.moderation_status??'approved')===statusFilter)).map(r=><tr key={r.id} className="border-t align-middle"><td className="p-3"><div className="flex gap-3 items-center">{r.image_url&&<img src={r.image_url} alt="" className="h-12 w-12 rounded-lg object-cover"/>}<div><strong>{r.title}</strong><p className="text-xs text-[#65756F]">{r.location} · {r.type??r.category}</p></div></div></td><td className="p-3 whitespace-nowrap">{formatPrice(Number(r.price_per_ton??r.price??0))}</td><td className="p-3"><span className="rounded-full bg-[#F3F6EC] px-2 py-1 whitespace-nowrap">{statusNames[r.moderation_status??'approved']??r.moderation_status}</span></td><td className="p-3"><div className="flex flex-wrap gap-1">{[['approved','Одобрить'],['rejected','Отклонить'],['hidden','Скрыть']].filter(([st])=>st!==(r.moderation_status??'approved')).map(([st,l])=><button disabled={busy||loadingData} key={st} className={btn} onClick={()=>moderate(listingTable,r.id,st)}>{l}</button>)}<button disabled={busy||loadingData} className="flex items-center gap-1 text-red-700 bg-red-50 rounded-lg px-3 py-2 hover:bg-red-100" onClick={()=>setDeleteTarget({table:listingTable,row:r})}><Trash2 size={15}/>Удалить</button></div></td></tr>)}</tbody></table></div>{!data(listingTable).some(r=>matches(r)&&(statusFilter==='all'||(r.moderation_status??'approved')===statusFilter))&&<p className="p-8 text-center text-[#65756F]">Объявления не найдены</p>}</section>}
 {tab==='users'&&data('profiles').filter(matches).map(r=><div key={r.id} className="admin-glass border p-3 rounded-xl flex flex-wrap items-center gap-3"><strong>{r.name}</strong><span>{r.email}</span><select className={btn} disabled={busy||loadingData||r.id===user.id} value={r.role==='logistics'?'':r.role} onChange={e=>change('profiles',r.id,{role:e.target.value as UserRole})}>{r.role==='logistics'&&<option value="" disabled>Требуется миграция</option>}{Object.entries(ROLE_LABELS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select><button disabled={busy||loadingData||r.id===user.id} className={btn} onClick={()=>change('profiles',r.id,{blocked:!r.blocked})}>{r.blocked?'Разблокировать':'Заблокировать'}</button></div>)}
 {tab==='history'&&data('moderation_history').map(r=><p key={r.id} className="admin-glass p-3 rounded-xl border">{new Date(r.created_at).toLocaleString('ru-RU')} · {r.target_table==='raw_materials'?'Сырьё':'Продукция'} · {r.target_id} · {statusNames[r.status]??r.status} {r.reason?`· ${r.reason}`:''}</p>)}
 {tab==='categories'&&<section className="space-y-2"><select className={btn} value={categoryKind} onChange={e=>setCategoryKind(e.target.value)}><option value="raw">Сырьё</option><option value="product">Продукция</option></select><input className="border p-2 rounded-lg" value={category} placeholder="Код существующей категории" onChange={e=>setCategory(e.target.value)}/><button className={btn} onClick={async()=>{const {error:e}=await supabase.from('platform_categories').upsert({id:categoryKind+':'+category,kind:categoryKind,code:category,label:category,active:true});if(e)setError(e.message);else{setCategory('');load();}}}>Добавить в справочник</button>{data('platform_categories').map(r=><p key={r.id}>{r.label} · {r.kind} <button className={btn} onClick={()=>change('platform_categories',r.id,{active:!r.active})}>{r.active?'Отключить':'Включить'}</button></p>)}</section>}
 {tab==='feedback'&&data('platform_feedback').filter(matches).map(r=><div key={r.id} className="admin-glass p-3 rounded-xl border">{r.kind} · {r.rating??''} · {r.body} · {r.created_at}</div>)}
 </div></div>{deleteTarget&&<div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" role="presentation"><section role="dialog" aria-modal="true" aria-labelledby="delete-title" className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl"><h2 id="delete-title" className="text-xl font-bold">Удалить объявление?</h2><p className="my-4">«{deleteTarget.row.title}» будет удалено из каталога. Отменить удаление нельзя.</p><div className="flex justify-end gap-2"><button disabled={busy} className={btn} onClick={()=>setDeleteTarget(null)}>Отмена</button><button disabled={busy} className="bg-red-700 text-white rounded-lg px-4 py-2" onClick={remove}>{busy?'Удаляем…':'Удалить'}</button></div>{error&&<p role="alert" className="text-red-700 mt-3">{error}</p>}</section></div>}</main>;
};
