import { Home,Map,Target,Trophy,UserRound } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
export function Navigation(){const {screen,setScreen}=useGameStore();const nav=[['home',Home,'Home'],['map',Map,'Worlds'],['challenges',Target,'Challenges'],['leaderboard',Trophy,'Leaders'],['profile',UserRound,'Profile']] as const;return <nav className="bottom-nav">{nav.map(([id,Icon,label])=><button className={screen===id?'active':''} onClick={()=>setScreen(id)} key={id}><Icon/><small>{label}</small></button>)}</nav>}
