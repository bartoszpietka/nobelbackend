const express = require('express')
const cors = require('cors')
const { connectDB } = require('../db')
const app = express()
const router = express.Router()

// podstawowy endpoint api
router.get('/', (req, res) => {
  res.send("jesteś na /api, spróbuj /api/laureates")
})

// endpoint wszystkich laureatów
router.get('/laureates', async (req, res) => {
  const { category, year, country, search } = req.query
  try {
    const db = await connectDB()
    const collection = db.collection('list')
    
    const query = {}
    if (category) query["prizes.category"] = category.toLowerCase()
    if (year) query["prizes.year"] = year
    if (country) query.bornCountry = country.charAt(0).toUpperCase() + country.slice(1)
    if (search) query.$or = [
      { firstname: search.charAt(0).toUpperCase() + search.slice(1) },
      { surname: search.charAt(0).toUpperCase() + search.slice(1) }
    ]
    
    const laureates = await collection.find(query).toArray()
    res.json(laureates)
  } catch (error) {
    console.error("api.js/laureates:", error)
  }
})

// endpoint id laureata
router.get('/laureates/:id', async (req, res) => {
  try {
    const db = await connectDB()
    const collection = db.collection('list')
    
    const laureates = await collection.find({ id: req.params.id }).toArray()
    res.json(laureates)
  } catch (error) {
    console.error("api.js/laureates/:id:", error)
  }
})

// endpoint statystyk kategorii
router.get('/stats/categories', async (req, res) => {
  try {
    const db = await connectDB()
    const collection = db.collection('list')
    
    const laureates = (await collection.find().toArray()).map(laureate => laureate.prizes.map(prize => prize.category)).flat()
    const counter = []

    for (const i of laureates) {
      const index = counter.findIndex(item => item.category === i)
      if (index !== -1) {
        counter[index].count += 1
      } else {
        counter.push({ category: i, count: 1 })
      }
    }
    res.json(counter)
  } catch (error) {
    console.error("api.js/stats/categories:", error)
  }
})

// endpoint statystyk 10 krajów
router.get('/stats/countries', async (req, res) => {
  try {
    const db = await connectDB()

    const pipeline = [
      {
        $match: {
          bornCountry: {
            $ne: null
          }
        }
      },
      {
        $group: {
          _id: "$bornCountry",
          laureateCount: {
            $sum: 1
          }
        }
      },
      {
        $sort: {
          laureateCount: -1
        }
      },
      {
        $limit: 10
      }
    ]

    const result = await db.collection('list').aggregate(pipeline).toArray();

    res.json(result);
  } catch (error) {
    console.error("api.js/stats/countries:", error)
  }
})

// endpoint wszystkich krajów
router.get('/stats/countries/all', async (req, res) => {
  try {
    const db = await connectDB()

    const pipeline = [
      {
        $match: {
          bornCountry: {
            $ne: null
          }
        }
      },
      {
        $group: {
          _id: "$bornCountryCode",
          laureateCount: {
            $sum: 1
          }
        }
      },
      {
        $sort: {
          laureateCount: -1
        }
      }
    ]

    const result = await db.collection('list').aggregate(pipeline).toArray();

    res.json(result);
  } catch (error) {
    console.error("api.js/stats/countries:", error)
  }
})

// endpoint statystyk lat
router.get('/stats/years', async (req, res) => {
  try {
    const db = await connectDB()
    const collection = db.collection('list')
    
    const laureates = (await collection.find().toArray()).map(laureate => laureate.prizes.map(prize => prize.year)).flat()
    const counter = []

    for (const i of laureates) {
      const index = counter.findIndex(item => item.category === i)
      if (index !== -1) {
        counter[index].count += 1
      } else {
        counter.push({ category: i, count: 1 })
      }
    }
    res.json(counter.sort((a, b) => a.category - b.category))
  } catch (error) {
    console.error("api.js/stats/years:", error)
  }
})

module.exports = router