import { useState } from 'react'
import { Check, Coffee, Gift, Plus, RotateCcw, Store } from 'lucide-react'

export function LoyaltyDemo() {
  const [count, setCount] = useState(4)
  const ready = count === 6
  return (
    <div className="sample loyalty" role="group" aria-label="Demonstração do cartão Volta">
      <div className="sample-heading">
        <span className="shop">
          <Coffee size={18} />
        </span>
        Café da Praça
      </div>
      <div aria-live="polite" aria-atomic="true">
        <strong>{ready ? 'Espresso liberado!' : '1 espresso de cortesia'}</strong>
        <div className="stamps" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className={count > i ? 'earned' : ''}>
              {i === 5 ? <Gift /> : count > i ? <Check /> : i + 1}
            </span>
          ))}
        </div>
        <p>{ready ? '6 de 6 carimbos · Recompensa disponível' : count + ' de 6 carimbos'}</p>
      </div>
      <button className="demo-btn" onClick={() => setCount(ready ? 0 : count + 1)}>
        {ready ? (
          <>
            <RotateCcw size={16} /> Simular resgate
          </>
        ) : (
          <>
            <Plus size={17} /> Simular carimbo
          </>
        )}
      </button>
    </div>
  )
}

const categories = [
  { name: 'Cafés', photo: 'cafe', item: 'Cappuccino', price: '12,00' },
  { name: 'Salgados', photo: 'croissant', item: 'Croissant', price: '14,00' },
  { name: 'Doces', photo: 'doce', item: 'Sundae de caramelo', price: '18,00' },
]

export function MenuDemo() {
  const [active, setActive] = useState(0)
  const dish = categories[active]
  return (
    <div className="sample menu" role="group" aria-label="Demonstração do cardápio MenuQR">
      <div className="sample-heading">
        <span className="shop">
          <Store size={17} />
        </span>
        Café da Praça
      </div>
      <div className="categories" role="group" aria-label="Categorias do cardápio">
        {categories.map(({ name }, i) => (
          <button key={name} aria-pressed={active === i} onClick={() => setActive(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className="dish" aria-live="polite" aria-atomic="true">
        <img
          key={dish.photo}
          loading="lazy"
          width="560"
          height="440"
          src={'/images/' + dish.photo + '.webp'}
          alt=""
        />
        <div>
          <strong>{dish.item}</strong>
          <span>R$ {dish.price}</span>
        </div>
      </div>
    </div>
  )
}
