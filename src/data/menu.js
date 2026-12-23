const chicken = 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=900&q=85'
const burger = 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=85'
const tenders = 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=85'
const wings = 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=900&q=85'
const fries = 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85'
const wrap = 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=85'
const lemonade = 'https://images.unsplash.com/photo-1513558161293-cdaf765edfd7?auto=format&fit=crop&w=900&q=85'
const sparklingWater = 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=85'

// Demonstration menu and prices only; these are not Madame Poulet's official prices.
export const menuProducts = [
    { id: 'fried-1', name: 'Classic Crispy Chicken', category: 'Fried Chicken', description: 'Golden, crunchy chicken with our house seasoning.', image: chicken, price: 12.5 },
    { id: 'fried-2', name: 'Spicy Chicken Pieces', category: 'Fried Chicken', description: 'Crispy chicken with a gentle cayenne kick.', image: chicken, price: 13.75 },
    { id: 'burger-1', name: 'Madame Chicken Burger', category: 'Chicken Burgers', description: 'Crispy chicken, lettuce, pickles and creamy sauce.', image: burger, price: 14.25 },
    { id: 'burger-2', name: 'Spicy Crunch Burger', category: 'Chicken Burgers', description: 'Crispy chicken, slaw and a spicy mayo.', image: burger, price: 14.75 },
    { id: 'tender-1', name: 'Original Chicken Tenders', category: 'Chicken Tenders', description: 'Hand-breaded chicken tenders with a dip.', image: tenders, price: 10.5 },
    { id: 'tender-2', name: 'Cajun Tender Basket', category: 'Chicken Tenders', description: 'Cajun-dusted tenders with a side of fries.', image: tenders, price: 13.5 },
    { id: 'wings-1', name: 'Maple BBQ Wings', category: 'Chicken Wings', description: 'Chicken wings glazed with smoky maple BBQ.', image: wings, price: 12.75 },
    { id: 'wings-2', name: 'Buffalo Hot Wings', category: 'Chicken Wings', description: 'Tangy buffalo wings served with cool dip.', image: wings, price: 12.75 },
    { id: 'poutine-1', name: 'Classic Chicken Poutine', category: 'Poutine', description: 'Crispy fries, cheese curds, gravy and chicken.', image: fries, price: 13.95 },
    { id: 'poutine-2', name: 'Smoky BBQ Poutine', category: 'Poutine', description: 'Fries, cheese curds, gravy and BBQ chicken.', image: fries, price: 14.95 },
    { id: 'wrap-1', name: 'Crispy Chicken Wrap', category: 'Wraps', description: 'Crispy chicken, lettuce and ranch in a soft wrap.', image: wrap, price: 11.5 },
    { id: 'wrap-2', name: 'Buffalo Chicken Wrap', category: 'Wraps', description: 'Buffalo chicken, crunchy slaw and cool dressing.', image: wrap, price: 12.25 },
    { id: 'side-1', name: 'Seasoned Fries', category: 'Sides', description: 'Hot, crisp fries finished with house seasoning.', image: fries, price: 4.25 },
    { id: 'side-2', name: 'Creamy Coleslaw', category: 'Sides', description: 'Fresh shredded cabbage in creamy dressing.', image: fries, price: 3.75 },
    { id: 'drink-1', name: 'House Lemonade', category: 'Drinks', description: 'Refreshing lemon drink, served chilled.', image: lemonade, price: 3.25 },
    { id: 'drink-2', name: 'Sparkling Water', category: 'Drinks', description: 'Chilled sparkling water.', image: sparklingWater, price: 2.75 },
    { id: 'combo-1', name: 'Chicken Burger Combo', category: 'Combos', description: 'Chicken burger, seasoned fries and a drink.', image: burger, price: 18.95 },
    { id: 'combo-2', name: 'Tenders & Wings Combo', category: 'Combos', description: 'Tenders, wings, fries and two dips to share.', image: wings, price: 21.5 },
]

export const categories = ['All', 'Fried Chicken', 'Chicken Burgers', 'Chicken Tenders', 'Chicken Wings', 'Poutine', 'Wraps', 'Sides', 'Drinks', 'Combos']
