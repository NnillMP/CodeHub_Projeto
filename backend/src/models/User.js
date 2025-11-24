const { DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: { 
    type: DataTypes.INTEGER.UNSIGNED, 
    autoIncrement: true, 
    primaryKey: true 
  },
  name: { 
    type: DataTypes.STRING(100), 
    allowNull: false 
  },
  email: { 
    type: DataTypes.STRING(150), 
    allowNull: false, 
    unique: true, 
    validate: { isEmail: true } 
  },
  passwordHash: { 
    type: DataTypes.STRING(255), 
    allowNull: false 
  },
  resetToken: {              // <-- campo novo para recuperação de senha
    type: DataTypes.STRING(255), 
    allowNull: true 
  }
}, {
  tableName: 'users',
  timestamps: true,
});

User.prototype.setPassword = async function (plain) {
  const saltRounds = 10;
  this.passwordHash = await bcrypt.hash(plain, saltRounds);
};

User.prototype.validatePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

module.exports = User;