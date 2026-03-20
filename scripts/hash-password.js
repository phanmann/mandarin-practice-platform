const bcrypt = require('bcryptjs')

async function hashPassword(password) {
  const saltRounds = 12
  const hash = await bcrypt.hash(password, saltRounds)
  console.log(`Password: ${password}`)
  console.log(`Hash: ${hash}`)
}

// Hash the default password
hashPassword('password123')