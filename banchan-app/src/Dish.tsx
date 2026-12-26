import React, { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

// 반찬을 위에서 내려다본 그림. 같은 id는 항상 같은 모양으로 그린다.
type Piece = 'anchovy' | 'pepper' | 'bean' | 'egg' | 'leaf' | 'meat' | 'fish' | 'weed' | 'cube' | 'roll' | 'ring' | 'sesame' | 'onion' | 'radish';
type Layer = [piece: Piece, cols: number, colors: string[]];

const DISHES: Record<string, { base: string; layers: Layer[] }> = {
  anchovy: { base: '#B9853F', layers: [['anchovy', 6, ['#E3C68E', '#D2AD6C', '#F0DBAF']], ['pepper', 3, ['#4F8A2C', '#3E7424']], ['sesame', 5, ['#FFF3D0']]] },
  beans: { base: '#3A2320', layers: [['bean', 6, ['#1D1416', '#2A1C1E', '#120C0E']], ['sesame', 5, ['#F3E3B8']]] },
  egg: { base: '#6B3515', layers: [['egg', 4, ['#C98B4E', '#D69C60', '#BA7A3E']], ['ring', 3, ['#8CB84A']]] },
  spinach: { base: '#2F6A2E', layers: [['leaf', 5, ['#3F8A38', '#2A5F2A', '#57A04A']], ['sesame', 6, ['#FFF3D0']]] },
  pork: { base: '#A92C12', layers: [['meat', 4, ['#D4532A', '#C2401D', '#E06B3A']], ['onion', 3, ['#F6D9B8']], ['ring', 4, ['#7FB341']]] },
  mackerel: { base: '#B23A17', layers: [['radish', 3, ['#F0B27A', '#EBA468']], ['fish', 3, ['#5D6F80', '#4C5D6E']], ['ring', 4, ['#7FB341']]] },
  seaweed: { base: '#C7B98A', layers: [['meat', 5, ['#8A5A40', '#9A6A4C']], ['weed', 3, ['#1F4A33', '#2B5C40', '#173A27']], ['weed', 5, ['#2B5C40', '#3B7350']], ['sesame', 4, ['#F6E7B0']]] },
  doenjang: { base: '#B98A45', layers: [['cube', 4, ['#FFF8E6', '#F7ECD0']], ['radish', 3, ['#A9CB62', '#93BB4E']], ['ring', 4, ['#5E9A35']]] },
  roll: { base: '#F2E3BD', layers: [['roll', 3, ['#FFCF3F', '#FBC22E']]] },
  potato: { base: '#9A5A1E', layers: [['cube', 4, ['#EDBE5C', '#E2AC44', '#F5CE78']], ['sesame', 6, ['#FFF3D0']]] },
};

function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function draw(p: Piece, c: string, s: number, alt: string) {
  switch (p) {
    case 'anchovy':
      return <><Path d={`M${-s * 0.75} 0Q0 ${-s * 0.32} ${s * 0.6} 0L${s * 0.85} ${-s * 0.14}V${s * 0.14}L${s * 0.6} 0Q0 ${s * 0.32} ${-s * 0.75} 0Z`} fill={c} stroke="#8F6226" strokeWidth={0.5} /><Circle cx={-s * 0.5} cy={-0.3} r={0.8} fill="#3A2715" /></>;
    case 'pepper':
      return <><Path d={`M${-s * 0.55} 0Q${-s * 0.1} ${-s * 0.4} ${s * 0.6} ${-s * 0.05}Q${s * 0.05} ${s * 0.22} ${-s * 0.55} 0Z`} fill={c} /><Path d={`M${-s * 0.35} ${-s * 0.06}Q0 ${-s * 0.24} ${s * 0.35} ${-s * 0.08}`} stroke="#93BF62" strokeWidth={1} fill="none" /></>;
    case 'bean':
      return <><Ellipse rx={s * 0.5} ry={s * 0.4} fill={c} /><Ellipse cx={-s * 0.14} cy={-s * 0.15} rx={s * 0.14} ry={s * 0.06} fill="#8E7F86" /></>;
    case 'egg':
      return <><Ellipse rx={s * 0.47} ry={s * 0.39} fill={c} stroke="#8A4F22" strokeWidth={0.8} /><Ellipse cx={-s * 0.13} cy={-s * 0.14} rx={s * 0.14} ry={s * 0.07} fill="#F3D3A6" /></>;
    case 'leaf':
      return <><Path d={`M${-s * 0.7} ${s * 0.1}Q${-s * 0.1} ${-s * 0.6} ${s * 0.6} ${-s * 0.1}Q${s * 0.1} ${s * 0.45} ${-s * 0.7} ${s * 0.1}Z`} fill={c} /><Path d={`M${-s * 0.9} ${s * 0.16}Q0 ${-s * 0.12} ${s * 0.45} ${-s * 0.08}`} stroke="#A6CF7E" strokeWidth={1.1} fill="none" /></>;
    case 'meat':
      return <><Path d={`M${-s * 0.6} ${-s * 0.1}Q${-s * 0.2} ${-s * 0.55} ${s * 0.25} ${-s * 0.34}Q${s * 0.75} ${-s * 0.2} ${s * 0.5} ${s * 0.2}Q${s * 0.1} ${s * 0.5} ${-s * 0.3} ${s * 0.32}Q${-s * 0.7} ${s * 0.25} ${-s * 0.6} ${-s * 0.1}Z`} fill={c} /><Path d={`M${-s * 0.35} ${-s * 0.05}Q0 ${-s * 0.28} ${s * 0.38} ${-s * 0.06}`} stroke={alt} strokeWidth={1.6} fill="none" opacity={0.75} /></>;
    case 'fish':
      return <><Rect x={-s * 0.55} y={-s * 0.36} width={s * 1.1} height={s * 0.72} rx={s * 0.16} fill="#F0D2AE" /><Path d={`M${-s * 0.55} ${-s * 0.2}Q${-s * 0.5} ${-s * 0.36} ${-s * 0.3} ${-s * 0.36}H${s * 0.3}Q${s * 0.55} ${-s * 0.36} ${s * 0.55} ${-s * 0.1}Q0 ${s * 0.1} ${-s * 0.55} 0Z`} fill={c} /><Path d={`M${-s * 0.35} ${-s * 0.2}q${s * 0.08} ${s * 0.12} ${s * 0.16} 0q${s * 0.08} ${s * 0.12} ${s * 0.16} 0q${s * 0.08} ${s * 0.12} ${s * 0.16} 0`} stroke="#22303D" strokeWidth={1.1} fill="none" /></>;
    case 'weed':
      return <Path d={`M${-s * 0.7} 0Q${-s * 0.4} ${-s * 0.5} 0 ${-s * 0.1}T${s * 0.7} ${-s * 0.1}Q${s * 0.4} ${s * 0.42} 0 ${s * 0.22}T${-s * 0.7} 0Z`} fill={c} />;
    case 'cube':
      return <><Rect x={-s * 0.38} y={-s * 0.38} width={s * 0.76} height={s * 0.76} rx={s * 0.1} fill={c} stroke="#B98A45" strokeWidth={0.7} /><Path d={`M${-s * 0.2} ${-s * 0.22}H${s * 0.14}`} stroke="#FFFFFF" strokeWidth={1.2} opacity={0.7} /></>;
    case 'roll':
      return <><Ellipse rx={s * 0.47} ry={s * 0.4} fill={c} stroke="#E0A21C" strokeWidth={1.2} /><Path d={`M${s * 0.32} 0A${s * 0.32} ${s * 0.27} 0 1 1 0 ${-s * 0.25}A${s * 0.2} ${s * 0.17} 0 1 1 ${-s * 0.14} ${s * 0.06}`} stroke="#D9951A" strokeWidth={1.4} fill="none" /><Circle cx={-s * 0.2} cy={s * 0.15} r={1.6} fill="#EE7A2B" /><Circle cx={s * 0.16} cy={-s * 0.12} r={1.6} fill="#EE7A2B" /><Circle cx={s * 0.05} cy={s * 0.2} r={1.5} fill="#5E9A35" /></>;
    case 'radish':
      return <><Path d={`M${-s * 0.5} ${s * 0.12}A${s * 0.5} ${s * 0.5} 0 0 1 ${s * 0.5} ${s * 0.12}Z`} fill={c} stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={1} /></>;
    case 'onion':
      return <Path d={`M${-s * 0.45} ${s * 0.1}Q0 ${-s * 0.4} ${s * 0.45} ${s * 0.1}`} stroke={c} strokeWidth={2.4} strokeLinecap="round" fill="none" />;
    case 'ring':
      return <Circle r={2.4} fill="none" stroke={c} strokeWidth={1.7} />;
    case 'sesame':
      return <Ellipse rx={1.3} ry={0.8} fill={c} />;
  }
}

export const Dish = memo(function Dish({ id }: { id: string }) {
  const dish = DISHES[id];
  const r = rng(id);
  let n = 0;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" accessibilityElementsHidden>
      <Rect width={100} height={100} fill={dish.base} />
      {dish.layers.map(([piece, cols, colors]) => {
        const step = 100 / cols;
        const small = piece === 'sesame' || piece === 'ring';
        const cells = [];
        for (let y = 0; y <= cols; y++)
          for (let x = 0; x <= cols; x++) {
            const jx = (r() - 0.5) * step * (small ? 0.9 : 0.4);
            const jy = (r() - 0.5) * step * (small ? 0.9 : 0.4);
            const turn = piece === 'roll' ? r() * 16 - 8 : r() * 360;
            const color = colors[Math.floor(r() * colors.length)];
            const alt = colors[colors.length - 1];
            const px = x * step + (y % 2 ? step / 2 : 0) + jx;
            const py = y * step + jy;
            cells.push(
              <G key={n++} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${turn.toFixed(0)})`}>
                {draw(piece, color, step * 1.12, alt)}
              </G>,
            );
          }
        return cells;
      })}
    </Svg>
  );
});
