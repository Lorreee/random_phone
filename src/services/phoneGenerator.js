/**
 * Phone number generation service.
 * Generates random Chinese phone numbers following MIIT allocation rules.
 */

// Valid Chinese phone number prefixes (MIIT allocation)
const PREFIXES = [
  130, 131, 132, 133, 134, 135, 136, 137, 138, 139,
  145, 146, 147, 148, 149,
  150, 151, 152, 155, 156, 157, 158, 159,
  165, 166, 167,
  170, 171, 172, 173, 174, 175, 176, 177, 178,
  180, 181, 182, 183, 184, 185, 186, 187, 188, 189,
  190, 191, 192, 193, 194, 195, 196, 197, 198, 199
];

const PHONE_LENGTH = 11;

/**
 * Generate a single random phone number with valid Chinese prefix.
 * @returns {string} 11-digit phone number
 */
function generatePhone() {
  const prefix = PREFIXES[Math.floor(Math.random() * PREFIXES.length)];
  const suffix = Array.from({ length: PHONE_LENGTH - String(prefix).length }, () =>
    Math.floor(Math.random() * 10)
  ).join('');
  return `${prefix}${suffix}`;
}

/**
 * Generate a batch of random phone numbers.
 * @param {number} count - Number of phones to generate (1-10)
 * @returns {string[]} Array of phone numbers
 */
function generateBatch(count = 1) {
  const phones = [];
  for (let i = 0; i < count; i++) {
    phones.push(generatePhone());
  }
  return phones;
}

/**
 * Validate if a phone number matches Chinese phone format rules.
 * @param {string} phone - Phone number to validate
 * @returns {boolean}
 */
function isValidPhone(phone) {
  if (!/^\d{11}$/.test(phone)) return false;
  const prefix = parseInt(phone.substring(0, 3), 10);
  return PREFIXES.includes(prefix);
}

module.exports = {
  generatePhone,
  generateBatch,
  isValidPhone,
  PREFIXES,
  PHONE_LENGTH
};
