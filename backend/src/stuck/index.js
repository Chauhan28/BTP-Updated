'use strict';

const { StuckDetector, normalizeCompilerMessage } = require('./stuckDetector');
const config = require('./stuckConfig');

module.exports = { StuckDetector, normalizeCompilerMessage, config };
