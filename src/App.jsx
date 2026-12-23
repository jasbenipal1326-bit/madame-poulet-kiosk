import { useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import {
    Alert, Avatar, Button, Card, CardContent, CardMedia, Chip, CssBaseline, Dialog, DialogActions,
    DialogContent, DialogTitle, Divider, IconButton,
    List, ListItem, ListItemText, MenuItem, Snackbar, Stack, TextField,
    ThemeProvider, Typography, createTheme,
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DeleteIcon from '@mui/icons-material/Delete'
import RemoveIcon from '@mui/icons-material/Remove'
import RestartAltIcon from '@mui/icons-material/RestartAlt'
import Navigation from './components/Navigation.jsx'
import FoodCard from './components/FoodCard.jsx'
import { ErrorMessage, LoadingState } from './components/Feedback.jsx'
import { categories, menuProducts } from './data/menu.js'
import './App.css'

const TAX_RATE = 0.14975
const RECIPES_URL = 'https://dummyjson.com/recipes?limit=0'
const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })
const money = (value) => currency.format(value)
const loadStored = (key, fallback) => {
    try {
        const value = localStorage.getItem(key)
        return value ? JSON.parse(value) : fallback
    } catch {
        return fallback
    }
}
const saveStored = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* Storage can be unavailable in private browsing. */ }
}

function makeTheme(darkMode) {
    return createTheme({
        palette: {
            mode: darkMode ? 'dark' : 'light',
            primary: { main: '#C62828' },
            secondary: { main: '#FFB300', contrastText: '#171717' },
            background: darkMode ? { default: '#171717', paper: '#242424' } : { default: '#F7F7F7', paper: '#FFFFFF' },
            text: darkMode ? { primary: '#FFFFFF', secondary: '#d0d0d0' } : { primary: '#171717', secondary: '#5d5d5d' },
        },
        typography: { fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', button: { fontWeight: 700, textTransform: 'none' } },
        shape: { borderRadius: 14 },
        components: { MuiButton: { styleOverrides: { root: { minHeight: 44, borderRadius: 10 } } }, MuiCard: { styleOverrides: { root: { borderRadius: 16 } } } },
    })
}

function AppShell() {
    const [darkMode, setDarkMode] = useState(() => loadStored('mp-dark-mode', false))
    const [cart, setCart] = useState(() => loadStored('mp-cart', []))
    const [history, setHistory] = useState(() => loadStored('mp-orders', []))
    const [adminMode, setAdminMode] = useState(false)
    const [removedIds, setRemovedIds] = useState(() => loadStored('mp-removed-menu-items', []))
    const [itemPendingRemoval, setItemPendingRemoval] = useState(null)
    const [notice, setNotice] = useState('')
    const [online, setOnline] = useState(() => navigator.onLine)
    const [recipes, setRecipes] = useState([])
    const [apiLoading, setApiLoading] = useState(true)
    const [apiError, setApiError] = useState('')
    const [apiAttempt, setApiAttempt] = useState(0)
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
    const theme = useMemo(() => makeTheme(darkMode), [darkMode])

    useEffect(() => saveStored('mp-cart', cart), [cart])
    useEffect(() => saveStored('mp-orders', history), [history])
    useEffect(() => saveStored('mp-removed-menu-items', removedIds), [removedIds])
    useEffect(() => saveStored('mp-dark-mode', darkMode), [darkMode])
    useEffect(() => {
        const root = document.documentElement
        root.style.setProperty('--app-paper', darkMode ? '#242424' : '#FFFFFF')
        root.style.setProperty('--app-ink', darkMode ? '#FFFFFF' : '#171717')
        root.style.setProperty('--app-muted', darkMode ? '#c7c7c7' : '#666666')
        root.style.setProperty('--app-border', darkMode ? '#424242' : '#e8e8e8')
    }, [darkMode])
    useEffect(() => {
        const handleOnline = () => setOnline(navigator.onLine)
        window.addEventListener('online', handleOnline)
        window.addEventListener('offline', handleOnline)
        return () => { window.removeEventListener('online', handleOnline); window.removeEventListener('offline', handleOnline) }
    }, [])

    useEffect(() => {
        const controller = new AbortController()
        const loadRecipes = async () => {
            setApiLoading(true)
            setApiError('')
            try {
                const response = await fetch(RECIPES_URL, { signal: controller.signal })
                if (!response.ok) throw new Error(`Recipe service returned status ${response.status}.`)
                const data = await response.json()
                if (!Array.isArray(data.recipes)) throw new Error('Recipe service returned an unexpected response.')
                const chickenRecipes = data.recipes.filter((recipe) => {
                    const ingredients = Array.isArray(recipe.ingredients) ? recipe.ingredients.join(' ') : ''
                    const recipeName = (recipe.name || '').toLowerCase()
                    const recipeText = `${recipeName} ${ingredients.toLowerCase()}`
                    return /chicken|poultry/.test(recipeText) && !/\bpizza\b/.test(recipeName)
                }).map((recipe) => ({
                    id: `api-${recipe.id}`,
                    apiId: recipe.id,
                    name: recipe.name,
                    category: 'Fried Chicken',
                    description: recipe.cuisine ? `${recipe.cuisine} chicken dish from DummyJSON.` : 'Chicken dish from DummyJSON.',
                    image: recipe.image,
                    ingredients: recipe.ingredients || [],
                    price: 12.5,
                    apiPowered: true,
                }))
                setRecipes(chickenRecipes)
            } catch (error) {
                if (error.name !== 'AbortError') {
                    setApiError(navigator.onLine
                        ? 'Chicken recipes could not be retrieved right now. Please try again.'
                        : 'You appear to be offline. The saved custom menu and cart are still available; connect to view API recipes.')
                    setRecipes([])
                }
            } finally {
                if (!controller.signal.aborted) setApiLoading(false)
            }
        }
        loadRecipes()
        return () => controller.abort()
    }, [apiAttempt])

    const addToCart = (food, quantity = 1, sauce = '') => {
        const cartKey = `${food.id}${sauce ? `-${sauce}` : ''}`
        setCart((current) => {
            const existing = current.find((item) => item.cartKey === cartKey)
            if (existing) return current.map((item) => item.cartKey === cartKey ? { ...item, quantity: item.quantity + quantity } : item)
            return [...current, { ...food, cartKey, quantity, sauce }]
        })
        setNotice(`${food.name} added to your cart.`)
    }

    const updateQuantity = (cartKey, delta) => setCart((current) => current
        .map((item) => item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item)
        .filter((item) => item.quantity > 0))
    const removeItem = (cartKey) => setCart((current) => current.filter((item) => item.cartKey !== cartKey))
    const toggleDarkMode = () => setDarkMode((value) => !value)
    const toggleAdminMode = () => setAdminMode((value) => !value)
    const confirmMenuRemoval = () => {
        if (!itemPendingRemoval) return
        setRemovedIds((current) => current.includes(itemPendingRemoval.id) ? current : [...current, itemPendingRemoval.id])
        setNotice(`${itemPendingRemoval.name} removed from the menu.`)
        setItemPendingRemoval(null)
    }
    const restoreRemovedItems = () => {
        setRemovedIds([])
        setNotice('All removed items restored to the menu.')
    }

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <BrowserRouter>
                <Navigation
                    cartCount={cartCount}
                    darkMode={darkMode}
                    onToggleTheme={toggleDarkMode}
                    adminMode={adminMode}
                    onToggleAdmin={toggleAdminMode}
                    onRestoreRemoved={restoreRemovedItems}
                    removedCount={removedIds.length}
                />
                <main className="app-content">
                    {!online && <Alert severity="info" className="offline-banner">You are offline. Your saved menu, cart and order history remain available; API-powered chicken dishes need an internet connection.</Alert>}
                    <Routes>
                        <Route path="/" element={<HomePage recipes={recipes} apiLoading={apiLoading} apiError={apiError} onRetry={() => setApiAttempt((value) => value + 1)} onAdd={addToCart} removedIds={removedIds} adminMode={adminMode} onRequestRemove={setItemPendingRemoval} onRestoreRemoved={restoreRemovedItems} />} />
                        <Route path="/food/:id" element={<FoodDetails recipes={recipes} removedIds={removedIds} onAdd={addToCart} />} />
                        <Route path="/cart" element={<CartPage cart={cart} onQuantity={updateQuantity} onRemove={removeItem} onComplete={(order) => { setHistory((previous) => { const updated = [order, ...previous]; saveStored('mp-orders', updated); return updated }); setCart([]) }} onNotice={setNotice} />} />
                        <Route path="/confirmation" element={<ConfirmationPage />} />
                        <Route path="/history" element={<HistoryPage orders={history} />} />
                        <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                </main>
                <Dialog open={Boolean(itemPendingRemoval)} onClose={() => setItemPendingRemoval(null)}>
                    <DialogTitle>Remove menu item?</DialogTitle>
                    <DialogContent>Are you sure you want to remove this item from the menu?</DialogContent>
                    <DialogActions>
                        <Button onClick={() => setItemPendingRemoval(null)}>Cancel</Button>
                        <Button color="error" variant="contained" onClick={confirmMenuRemoval}>Remove</Button>
                    </DialogActions>
                </Dialog>
                <footer className="site-footer"><Typography>Madame Poulet Kiosk · Demo menu and prices in CAD are for demonstration only.</Typography><Typography>Orders in this project are simulated and are not sent to a restaurant.</Typography></footer>
                <Snackbar open={Boolean(notice)} autoHideDuration={3200} onClose={() => setNotice('')} message={notice} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
            </BrowserRouter>
        </ThemeProvider>
    )
}

function HomePage({ recipes, apiLoading, apiError, onRetry, onAdd, removedIds, adminMode, onRequestRemove, onRestoreRemoved }) {
    const [category, setCategory] = useState('All')
    const [search, setSearch] = useState('')
    const searchError = search.trim().length === 1 ? 'Enter at least two characters to search.' : ''
    const query = search.trim().length >= 2 ? search.trim().toLowerCase() : ''
    const visibleProducts = [...menuProducts, ...recipes].filter((food) => !removedIds.includes(food.id)
        && (category === 'All' || food.category === category)
        && (!query || `${food.name} ${food.description} ${food.category}`.toLowerCase().includes(query)))

    return (
        <>
            <section className="hero-panel">
                <div className="hero-copy">
                    <Chip label="CRISPY · JUICY · MADE WITH CARE" color="secondary" className="hero-chip" />
                    <Typography component="h1" variant="h1">Chicken worth<br /><span>gathering for.</span></Typography>
                    <Typography className="hero-description">Welcome to Madame Poulet. Explore our chicken favourites, build your order and enjoy a quick, simple kiosk experience.</Typography>
                    <Button href="#restaurant-menu" variant="contained" size="large">Explore the menu</Button>
                    <Typography className="demo-note">Demonstration menu · Prices shown in CAD</Typography>
                </div>
                <div className="hero-photo" role="img" aria-label="Crispy fried chicken with golden coating" />
            </section>

            <section id="restaurant-menu" className="menu-section">
                <div className="section-heading">
                    <div><Typography className="section-kicker">MADE FOR CHICKEN LOVERS</Typography><Typography component="h2" variant="h2">Our menu</Typography></div>
                    <Typography className="section-aside">Sample items and prices for this student project.</Typography>
                </div>
                {adminMode && <Button variant="outlined" onClick={onRestoreRemoved} sx={{ mb: 2 }} disabled={!removedIds.length}>Restore removed items</Button>}
                <TextField fullWidth label="Search the menu" value={search} onChange={(event) => setSearch(event.target.value)} error={Boolean(searchError)} helperText={searchError || 'Search by food name, category or description.'} inputProps={{ maxLength: 80 }} InputProps={{ endAdornment: search && <Button onClick={() => setSearch('')} aria-label="Clear search">Clear</Button> }} />
                <Stack direction="row" className="category-row" spacing={1} aria-label="Filter by category">
                    {categories.map((item) => <Chip key={item} label={item} clickable color={category === item ? 'primary' : 'default'} variant={category === item ? 'filled' : 'outlined'} onClick={() => setCategory(item)} />)}
                </Stack>
                {apiLoading && <LoadingState label="Loading API-powered chicken dishes…" />}
                {apiError && <ErrorMessage message={apiError} onRetry={onRetry} />}
                {!apiLoading && !apiError && !recipes.length && <Alert severity="info" sx={{ mb: 2 }}>No API-powered chicken dishes were returned. The custom menu is still available.</Alert>}
                {visibleProducts.length ? <div className="food-grid">{visibleProducts.map((food) => <FoodCard key={food.id} food={food} onAdd={onAdd} adminMode={adminMode} onRequestRemove={onRequestRemove} />)}</div> : <Alert severity="info">No menu items match this search. Try another word or clear your search.</Alert>}
            </section>
        </>
    )
}

function FoodDetails({ recipes, removedIds, onAdd }) {
    const { id } = useParams()
    const navigate = useNavigate()
    const food = !removedIds.includes(id)
        ? [...menuProducts, ...recipes].find((item) => item.id === id)
        : undefined
    const [quantity, setQuantity] = useState(1)
    const [sauce, setSauce] = useState('')
    if (!food) return <PageFrame title="Food item not found"><Alert severity="warning">This item ID is not available in the menu.</Alert><Button component={Link} to="/" startIcon={<ArrowBackIcon />}>Back to menu</Button></PageFrame>
    const add = () => { onAdd(food, quantity, sauce); navigate('/cart') }

    return <PageFrame title="Food details" className="detail-page">
        <Button onClick={() => navigate(-1)} startIcon={<ArrowBackIcon />}>Back to menu</Button>
        <Card className="detail-card"><CardMedia component="img" image={food.image} alt={food.name} onError={(event) => { event.currentTarget.src = 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=900&q=85' }} /><CardContent>
            <Chip color="secondary" label={food.category} /><Typography variant="h2" component="h1">{food.name}</Typography><Typography>{food.description}</Typography>
            {food.ingredients && <><Typography variant="h3" component="h2">Ingredients</Typography><Typography>{food.ingredients.join(', ')}</Typography></>}
            <Typography className="detail-price">{money(food.price)} <small>CAD · demonstration price</small></Typography>
            <TextField select label="Optional sauce" value={sauce} onChange={(event) => setSauce(event.target.value)} fullWidth><MenuItem value="">No extra sauce</MenuItem><MenuItem value="BBQ">BBQ sauce</MenuItem><MenuItem value="Ranch">Ranch sauce</MenuItem><MenuItem value="Spicy mayo">Spicy mayo</MenuItem></TextField>
            <div className="quantity-picker"><Typography>Quantity</Typography><IconButton aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))}><RemoveIcon /></IconButton><Typography>{quantity}</Typography><IconButton aria-label="Increase quantity" onClick={() => setQuantity((value) => value + 1)}><AddIcon /></IconButton></div>
            <Button fullWidth variant="contained" onClick={add}>Add {money(food.price * quantity)} to cart</Button>
        </CardContent></Card>
    </PageFrame>
}

function CartPage({ cart, onQuantity, onRemove, onComplete, onNotice }) {
    const navigate = useNavigate()
    const [name, setName] = useState('')
    const [submitted, setSubmitted] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const submittingRef = useRef(false)
    const customerNameError = submitted && name.trim().length < 2 ? 'Please enter a name with at least two characters.' : ''
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const tax = Math.round(subtotal * TAX_RATE * 100) / 100
    const total = Math.round((subtotal + tax) * 100) / 100

    const placeOrder = async (event) => {
        event.preventDefault()
        setSubmitted(true)
        if (!cart.length) { onNotice('Your cart is empty. Add a menu item before placing an order.'); return }
        if (name.trim().length < 2 || submittingRef.current) return
        submittingRef.current = true
        setSubmitting(true)
        try {
            // This is a local simulation; no real restaurant receives this order.
            const order = {
                orderNumber: `MP-${Date.now().toString().slice(-8)}`,
                customerName: name.trim(),
                date: new Date().toISOString(),
                items: cart.map(({ id, name: itemName, price, quantity, sauce }) => ({ id, name: itemName, price, quantity, sauce })),
                subtotal, tax, total,
            }
            await Promise.resolve()
            saveStored('mp-latest-order', order)
            onComplete(order)
            navigate('/confirmation', { replace: true })
        } finally {
            submittingRef.current = false
            setSubmitting(false)
        }
    }

    return <PageFrame title="Shopping cart" className="cart-page">
        {!cart.length ? <Card className="empty-card"><CardContent><Typography variant="h2" component="h1">Your cart is empty</Typography><Typography>Choose something from our chicken menu to begin a demo order.</Typography><Button component={Link} to="/" variant="contained">Browse the menu</Button></CardContent></Card> : <div className="cart-layout">
            <Card><CardContent><Typography variant="h2" component="h1">Your items</Typography><List>{cart.map((item) => <ListItem key={item.cartKey} divider className="cart-list-item" secondaryAction={<IconButton edge="end" aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.cartKey)}><DeleteIcon /></IconButton>}>
                <ListItemText primary={item.name} secondary={`${item.category}${item.sauce ? ` · ${item.sauce} sauce` : ''} · ${money(item.price)} each`} />
                <Avatar className="cart-item-image" src={item.image} alt={item.name} imgProps={{ onError: (event) => { event.currentTarget.src = 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=900&q=85' } }} />
                <div className="quantity-picker compact"><IconButton aria-label={`Decrease ${item.name} quantity`} onClick={() => onQuantity(item.cartKey, -1)}><RemoveIcon /></IconButton><Typography>{item.quantity}</Typography><IconButton aria-label={`Increase ${item.name} quantity`} onClick={() => onQuantity(item.cartKey, 1)}><AddIcon /></IconButton></div>
                <Typography className="line-total">{money(item.price * item.quantity)}</Typography>
            </ListItem>)}</List></CardContent></Card>
            <Card><CardContent><Typography variant="h2" component="h2">Order summary</Typography><form onSubmit={placeOrder} noValidate>
                <TextField label="Customer name" value={name} onChange={(event) => setName(event.target.value)} error={Boolean(customerNameError)} helperText={customerNameError || 'Enter at least two characters.'} fullWidth required />
                <div className="totals"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Estimated Quebec sales tax (14.975%)</span><strong>{money(tax)}</strong></div><Divider /><div className="grand-total"><span>Total</span><strong>{money(total)}</strong></div></div>
                <Button type="submit" variant="contained" fullWidth disabled={submitting}>{submitting ? 'Placing demo order…' : 'Place demo order'}</Button>
                <Typography className="simulation-note">Checkout is simulated locally. No payment is taken and no order is sent to the restaurant.</Typography>
            </form></CardContent></Card>
        </div>}
    </PageFrame>
}

function ConfirmationPage() {
    const [order] = useState(() => loadStored('mp-latest-order', null))
    if (!order) return <PageFrame title="Order confirmation"><Alert severity="info">There is no recent order to show. Place a demo order from your cart to see its confirmation here.</Alert><Button component={Link} to="/">Start a new order</Button></PageFrame>
    return <PageFrame title="Order confirmation" className="confirmation-page"><Card><CardContent>
        <Typography className="success-mark">✓</Typography><Typography variant="h2" component="h1">Demo order confirmed</Typography><Typography>Thank you, {order.customerName}. Your sample order has been saved on this device.</Typography>
        <div className="confirmation-meta"><Typography>Order number: <strong>{order.orderNumber}</strong></Typography><Typography>Total: <strong>{money(order.total)}</strong></Typography></div>
        <List>{order.items.map((item, index) => <ListItem key={`${item.id}-${index}`} divider><ListItemText primary={`${item.quantity} × ${item.name}${item.sauce ? ` (${item.sauce} sauce)` : ''}`} secondary={money(item.price * item.quantity)} /></ListItem>)}</List>
        <Button component={Link} to="/" variant="contained" startIcon={<RestartAltIcon />}>Start a new order</Button>
    </CardContent></Card></PageFrame>
}

function HistoryPage({ orders }) {
    return <PageFrame title="Order history" className="history-page">
        {!orders.length ? <Alert severity="info">No demo orders are saved yet. Your completed local simulations will appear here.</Alert> : <Stack spacing={2}>{orders.map((order) => <Card key={order.orderNumber}><CardContent>
            <div className="history-order-heading"><div><Typography variant="h3">Order {order.orderNumber}</Typography><Typography>{new Date(order.date).toLocaleString()}</Typography><Typography>Customer: {order.customerName}</Typography></div><Chip color="primary" label={money(order.total)} /></div>
            <List dense>{order.items.map((item, index) => <ListItem key={`${order.orderNumber}-${item.id}-${index}`}><ListItemText primary={`${item.quantity} × ${item.name}${item.sauce ? ` (${item.sauce} sauce)` : ''}`} /></ListItem>)}</List>
            <Typography className="history-total">Subtotal {money(order.subtotal)} · estimated tax {money(order.tax)} · total {money(order.total)}</Typography>
        </CardContent></Card>)}</Stack>}
    </PageFrame>
}

function PageFrame({ title, children, className = '' }) {
    return <section className={`page-frame ${className}`}><Typography component="h1" variant="h2" className="page-title">{title}</Typography>{children}</section>
}

function NotFoundPage() {
    return <PageFrame title="Page not found"><Alert severity="warning">This page does not exist.</Alert><Button component={Link} to="/">Return to the menu</Button></PageFrame>
}

export default function App() {
    return <AppShell />
}
