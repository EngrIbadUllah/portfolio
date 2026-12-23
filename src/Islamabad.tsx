import { useId } from 'react'
import { MapPin } from 'lucide-react'

// Angular roof, four pencil minarets and the hill contours behind Islamabad.
const ridges = [
  'M-10 151l38 11 41-23 42 15 24-4 28 12 41-9 33 14 24-15 51 10 32-18 30 2 37-23 18 7 62-41 46 13 26-10 46 17 19-9 32 9',
  'M-10 144l48 26 51 1 24 17 30-5 22 14 41-23 38 14 42-7 46 5 51-18 21 1 56-27 45 5 43-17 15 8 43-21 22 1 21-13 26 6 35-17',
  'M-10 180l41 7 24-5 30 17 38 3 52-11 28 5 54-11 45 14 18-7 25 7 50-10 21-14 31 9 33-13 35 3 35-15 13 4 25-13 17 3 43-16 16 8 43-13',
  'M-10 220l52-12 63 11 53-6 38 11 39-13 50 8 32-15 45 6 23-9 33 6 40-14 44 8 19-11 24 5 31-12 23 4 31-10 60-4',
]
function Tower({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path fill="#f8fdff" d="M-8 0L-4-187L0-247L4-187L8 0Z" />
      <path fill="#99c2ff" d="M0-247L4-187L8 0H0Z" />
      <path stroke="#213f95" strokeWidth="1" d="M0-243v-11m-3 83L-5-12M3-171L5-12" />
      <path d="M-6-191H6V-186H-6ZM-6-182H6V-180H-6Z" fill="#fdfdff" />
      <path d="M-6-187H6M-6-180H6" stroke="#2257bc" strokeWidth="1.5" />
    </g>
  )
}

export function Islamabad({ location }: { location: string }) {
  const key = useId()
  return (
    <figure className="islamabad">
      <svg viewBox="0 0 620 358" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id={key + 'sky'} x1="0" y1="0" x2=".25" y2="1">
            <stop stopColor="#93befd" />
            <stop offset=".68" stopColor="#ecf6ff" />
          </linearGradient>
          <pattern id={key + 'windows'} width="8" height="4" patternUnits="userSpaceOnUse">
            <rect width="6" height="4" fill="#153b8e" />
          </pattern>
        </defs>
        <rect width="620" height="358" fill={`url(#${key}sky)`} />
        <circle cx="462" cy="97" r="55" fill="#fffdf1" />
        <g fill="none" stroke="#f5faff" strokeWidth=".8" opacity=".72">
          {[66, 78, 91, 105].map((r) => (
            <circle key={r} cx="462" cy="97" r={r} />
          ))}
        </g>
        <g
          className="sky-birds"
          stroke="#265895"
          fill="none"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M222 96q7 0 10 4q4-6 10-7m3-11q5-1 8 2q2-4 7-5m-49 35q5 0 7 3q2-4 7-6" />
        </g>
        {ridges.map((ridge, i) => (
          <path
            key={i}
            d={ridge + ' V300H-10Z'}
            fill={['#95b8ec', '#6d9de4', '#4576d7', '#234cb5'][i]}
          />
        ))}
        <path fill="#19378a" d="M0 250l56-15 47 3 81-8 83 29 82-25 99 4 46-8 42 4 84-24v104H0Z" />
        <g fill="#102d76">
          {Array.from({ length: 97 }, (_, i) => {
            const x = i * 6.5,
              y = 248 + 12 * Math.sin(i * 0.38) + 8 * Math.sin(i * 2.16)
            return <circle key={i} cx={x} cy={y} r={10 + (i % 6)} />
          })}
          <rect y="258" width="620" height="60" />
        </g>
        <Tower x={215} y={279} scale={0.78} />
        <Tower x={405} y={279} scale={0.78} />
        <path fill="#e9f5ff" d="M40 259h540v32H40z" />
        <path fill={`url(#${key}windows)`} d="M40 265h540v22H40z" />
        <path stroke="#fff" strokeWidth="3" d="M28 259H592M31 288H589" />
        <g className="tent-roof">
          <path d="M150 271L310 137L470 271V293H150Z" fill="#c1ddff" />
          <path d="M150 271L310 137L221 247Z" fill="#fff" />
          <path d="M470 271L310 137L399 247Z" fill="#81aff3" />
          <path d="M221 247L310 137L399 247L310 213Z" fill="#f7fcff" />
          <path d="M310 137L399 247L310 213Z" fill="#daeaff" />
          <path d="M221 247L310 213L399 247V293H221Z" fill="#3671ce" />
          <path d="M230 250L310 220L390 250V289H230Z" fill={`url(#${key}windows)`} />
          <path
            d="M310 217V290M155 270L221 247L310 213L399 247L465 270M310 141v-18"
            fill="none"
            stroke="#fff"
            strokeWidth="3"
          />
          <path d="M310 116v17" stroke="#193578" strokeWidth="1.5" />
          <path d="M306 110a6 6 0 1 0 9-1a5 5 0 1 1-9 1" fill="#193578" />
          <path
            d="M195 260V292M425 260V292M221 247V292M399 247V292"
            fill="none"
            stroke="#f8fbff"
            strokeWidth="4"
          />
        </g>
        <Tower x={142} y={299} />
        <Tower x={478} y={299} />
        <path d="M0 296H620V358H0Z" fill="#2a56c1" />
        <path
          d="M0 296H620M62 300H558M92 304H528M78 309H542M69 314H551"
          stroke="#cfebff"
          strokeWidth="2"
        />
        <g fill="none" stroke="#8bb3fc" strokeWidth=".9">
          {Array.from({ length: 17 }, (_, i) => (
            <path key={i} d={`M${310 + (i - 8) * 31} 317l${(i - 8) * 30} 52`} />
          ))}
          <path d="M0 323H620M0 335H620M0 352H620" />
        </g>
      </svg>
      <figcaption>
        <MapPin size={14} aria-hidden="true" />
        {location}
      </figcaption>
    </figure>
  )
}
