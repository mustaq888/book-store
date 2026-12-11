import { useRef, useState } from 'react'
import './App.css'

const books = [
  { id: 'quiet', title: 'The Quiet Atlas', author: 'Mira Sen', genre: 'Fiction', price: 399, cover: 'plum' },
  { id: 'future', title: 'Notes from the Future', author: 'A. Iyer', genre: 'Sci-fi', price: 549, cover: 'sun' },
  { id: 'craft', title: 'The Craft of Focus', author: 'N. Rao', genre: 'Non-fiction', price: 449, cover: 'mint' },
  { id: 'rivers', title: 'Where the Rivers Meet', author: 'Leena Das', genre: 'Fiction', price: 349, cover: 'ink' },
  { id: 'orbit', title: 'The Last Orbit', author: 'Arjun Mehta', genre: 'Sci-fi', price: 599, cover: 'rose' },
  { id: 'small', title: 'A Year of Small Things', author: 'Riya Bose', genre: 'Non-fiction', price: 379, cover: 'clay' },
]
const genres = ['All', 'Fiction', 'Sci-fi', 'Non-fiction']
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const storageKey = 'chapter-corner-cart-v1'

function readCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    return Object.fromEntries(books.flatMap(({ id }) =>
      Number.isInteger(saved?.[id]) && saved[id] > 0 ? [[id, Math.min(saved[id], 99)]] : [],
    ))
  } catch {
    return {}
  }
}

function Cover({ book }) {
  return (
    <div className={`cover cover--${book.cover}`} aria-hidden="true">
      <span>{book.genre}</span>
      <strong>{book.title}</strong>
      <small>{book.author}</small>
    </div>
  )
}

function App() {
  const [cart, setCart] = useState(readCart)
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('All')
  const [notice, setNotice] = useState('')
  const [order, setOrder] = useState(null)
  const cartDialog = useRef(null)
  const searchText = query.trim().toLowerCase()
  const filtered = books.filter((book) =>
    (genre === 'All' || genre === book.genre) &&
    `${book.title} ${book.author}`.toLowerCase().includes(searchText),
  )
  const cartBooks = books.filter(({ id }) => cart[id])
  const count = cartBooks.reduce((sum, { id }) => sum + cart[id], 0)
  const total = cartBooks.reduce((sum, { id, price }) => sum + cart[id] * price, 0)

  function saveCart(next) {
    setCart(next)
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      // The cart remains usable for this visit if browser storage is unavailable.
    }
  }

  function changeQuantity(book, amount) {
    const quantity = Math.min(99, (cart[book.id] ?? 0) + amount)
    const next = { ...cart }
    if (quantity <= 0) delete next[book.id]
    else next[book.id] = quantity
    saveCart(next)
    setOrder(null)
    setNotice(quantity > 0 ? `${book.title}: ${quantity} in cart` : `${book.title} removed from cart`)
  }

  function placeOrder() {
    if (!count) return
    setOrder({ count, total })
    saveCart({})
  }

  return (
    <>
      <header className="site-header">
        <div className="shell header-content">
          <a href="#" className="wordmark">Chapter<span>Corner</span></a>
          <button className="cart-button" type="button" onClick={() => cartDialog.current.showModal()}>
            Cart <strong>{count}</strong>
          </button>
        </div>
      </header>
      <main className="shell">
        <section className="hero">
          <div>
            <h1>Find your next<br />good read.</h1>
            <p>Browse a small collection of fiction, sci-fi and nonfiction. Search by title or author and build your reading list.</p>
            <a href="#catalogue" className="primary">Browse books</a>
          </div>
          <div className="hero-book"><Cover book={books[0]} /></div>
        </section>
        <section id="catalogue" className="catalogue" aria-labelledby="catalogue-title">
          <div className="catalogue-heading">
            <h2 id="catalogue-title">Browse the shelf</h2>
            <label className="search">
              <span className="sr-only">Search books</span>
              <input type="search" placeholder="Search title or author" value={query} onChange={(event) => setQuery(event.target.value)} />
            </label>
          </div>
          <div className="filters" role="group" aria-label="Filter by genre">
            {genres.map((item) => (
              <button key={item} type="button" aria-pressed={genre === item} onClick={() => setGenre(item)}>{item}</button>
            ))}
          </div>
          {filtered.length ? (
            <ul className="books">
              {filtered.map((book) => (
                <li key={book.id} className="book-card">
                  <Cover book={book} />
                  <div className="book-info">
                    <h3>{book.title}</h3>
                    <p>{book.author} · {book.genre}</p>
                    <div className="book-actions">
                      <strong>{money.format(book.price)}</strong>
                      <button type="button" aria-label={`Add ${book.title} to cart`} disabled={cart[book.id] >= 99} onClick={() => changeQuantity(book, 1)}>Add to cart</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : <p className="empty">No books match your search.</p>}
        </section>
      </main>
      <p className="sr-only" role="status">{notice}</p>
      <dialog ref={cartDialog} aria-labelledby="cart-title">
        <div className="dialog-heading">
          <h2 id="cart-title">Your cart</h2>
          <form method="dialog"><button type="submit">Close</button></form>
        </div>
        {order ? (
          <div role="status">
            <h3>Demo order placed</h3>
            <p>{order.count} {order.count === 1 ? 'book' : 'books'} · {money.format(order.total)}</p>
            <p>No payment was collected.</p>
          </div>
        ) : cartBooks.length ? (
          <>
            <ul className="cart-items">
              {cartBooks.map((book) => (
                <li key={book.id}>
                  <div><strong>{book.title}</strong><br />{money.format(book.price * cart[book.id])}</div>
                  <div className="quantity">
                    <button type="button" aria-label={`Decrease quantity of ${book.title}`} onClick={() => changeQuantity(book, -1)}>−</button>
                    <span>{cart[book.id]}</span>
                    <button type="button" aria-label={`Increase quantity of ${book.title}`} disabled={cart[book.id] >= 99} onClick={() => changeQuantity(book, 1)}>+</button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="total"><strong>Total</strong><strong>{money.format(total)}</strong></div>
            <p className="demo-note">Demo checkout. No payment or shipping details required.</p>
            <button className="primary checkout" type="button" onClick={placeOrder}>Place demo order</button>
          </>
        ) : <p>Your cart is empty.</p>}
      </dialog>
    </>
  )
}

export default App
