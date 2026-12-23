import { Button, Card, CardActions, CardContent, CardMedia, Chip, IconButton, Typography } from '@mui/material'
import AddShoppingCartOutlinedIcon from '@mui/icons-material/AddShoppingCartOutlined'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlineOutlined'
import { Link } from 'react-router-dom'

const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' })
const fallbackImage = 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=900&q=85'

export default function FoodCard({ food, onAdd, adminMode, onRequestRemove }) {
    const handleRemove = (event) => {
        event.preventDefault()
        event.stopPropagation()
        onRequestRemove(food)
    }

    return (
        <Card className="food-card" component="article">
            {adminMode && (
                <IconButton
                    className="food-card-delete"
                    aria-label={`Remove ${food.name} from menu`}
                    onClick={handleRemove}
                    color="error"
                    size="small"
                >
                    <DeleteOutlineIcon />
                </IconButton>
            )}
            <Link className="food-card-image-link" to={`/food/${food.id}`} aria-label={`View ${food.name} details`}>
                <CardMedia
                    component="img"
                    image={food.image || fallbackImage}
                    alt={food.name}
                    className="food-card-image"
                    onError={(event) => { event.currentTarget.src = fallbackImage }}
                />
            </Link>
            <CardContent className="food-card-content">
                <Chip size="small" color="secondary" label={food.category} />
                {food.apiPowered && <Chip size="small" variant="outlined" label="DummyJSON · demo" />}
                <div className="food-card-title-row">
                    <Typography variant="h3" component="h3">{food.name}</Typography>
                    <Typography className="food-price">{currency.format(food.price)}</Typography>
                </div>
                <Typography className="food-description">{food.description}</Typography>
            </CardContent>
            <CardActions className="food-card-actions">
                <Button component={Link} to={`/food/${food.id}`} variant="text">Details</Button>
                <Button variant="contained" onClick={() => onAdd(food)} startIcon={<AddShoppingCartOutlinedIcon />}>Add</Button>
            </CardActions>
        </Card>
    )
}
