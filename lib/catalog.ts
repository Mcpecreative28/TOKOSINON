export type CatalogTier = {
  id?: string;
  label: string;
  price: number;
  seasonPhase?: string | null;
  finalPrice?: number;
  discountAmount?: number;
  discountName?: string | null;
  discountBadge?: string | null;
};

export type CatalogProduct = {
  id?: string;
  categoryId?: string;
  categorySlug?: string;
  slug: string;
  name: string;
  game: "Blood Strike" | "Echocalypse";
  description: string;
  imageUrl?: string | null;
  region?: string;
  tiers: CatalogTier[];
};

export const catalog: CatalogProduct[] = [
  {slug:"br-early",name:"Battle Royale / Early",game:"Blood Strike",description:"Paket poin fase awal season.",tiers:[{label:"100 Points",price:4000},{label:"1.000 Points",price:25000}]},
  {slug:"br-mid",name:"Battle Royale / Mid",game:"Blood Strike",description:"Paket poin fase pertengahan season.",tiers:[{label:"100 Points",price:3000},{label:"1.000 Points",price:23000}]},
  {slug:"br-late",name:"Battle Royale / Late",game:"Blood Strike",description:"Paket poin fase akhir season.",tiers:[{label:"100 Points",price:2000},{label:"1.000 Points",price:19000}]},
  {slug:"squad-fight",name:"Squad Fight",game:"Blood Strike",description:"Bantuan star mode Squad Fight.",tiers:[{label:"1 Star",price:2500},{label:"5 Stars",price:8000}]},
  {slug:"echo-original",name:"Echocalypse / Original",game:"Echocalypse",region:"Original",description:"Pendampingan progres server Original.",tiers:[{label:"Daily",price:5000},{label:"Level Up",price:4000},{label:"Basic UR/MR Gacha",price:12000},{label:"MR Coordinator",price:30000}]},
  {slug:"echo-sea",name:"Echocalypse / SEA",game:"Echocalypse",region:"SEA",description:"Pendampingan progres server SEA.",tiers:[{label:"Daily",price:5000},{label:"Level Up",price:8000},{label:"Basic UR/MR Gacha",price:13000},{label:"MR Coordinator",price:34000}]},
  {slug:"monthly-worker",name:"Monthly Worker",game:"Echocalypse",description:"Paket bantuan bulanan.",tiers:[{label:"30 Days",price:50000}]}
];

export const rupiah=(n:number)=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);
