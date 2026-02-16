#!/usr/bin/env node

/**
 * LLM Cost Tracker - 追踪LLM API调用成本
 * 
 * 用法:
 *   node tracker.js add --model gpt-4 --input 1000 --output 500
 *   node tracker.js report
 *   node tracker.js today
 *   node tracker.js week
 */

const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(process.env.HOME || process.env.USERPROFILE, '.llm-cost-tracker.json');

// 模型定价（$/1M tokens）
const PRICING = {
  // OpenAI
  'gpt-4': { input: 30, output: 90 },
  'gpt-4-turbo': { input: 10, output: 30 },
  'gpt-4o': { input: 2.5, output: 10 },
  'gpt-4o-mini': { input: 0.15, output: 0.6 },
  'gpt-3.5-turbo': { input: 0.5, output: 1.5 },
  
  // Anthropic
  'claude-opus': { input: 15, output: 75 },
  'claude-sonnet': { input: 3, output: 15 },
  'claude-haiku': { input: 0.25, output: 1.25 },
  
  // MiniMax
  'minimax': { input: 0.1, output: 0.1 },
  'MiniMax-M2.5': { input: 0.1, output: 0.1 },
  'MiniMax-M2.1': { input: 0.05, output: 0.05 },
  
  // Ollama (本地，免费)
  'ollama': { input: 0, output: 0 },
  'qwen': { input: 0, output: 0 },
  'llama': { input: 0, output: 0 },
};

// 加载数据
function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { records: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return { records: [] };
  }
}

// 保存数据
function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// 计算成本
function calculateCost(model, inputTokens, outputTokens) {
  const pricing = PRICING[model] || { input: 0, output: 0 };
  const inputCost = (inputTokens / 1_000_000) * pricing.input;
  const outputCost = (outputTokens / 1_000_000) * pricing.output;
  return inputCost + outputCost;
}

// 添加记录
function addRecord(model, inputTokens, outputTokens, notes = '') {
  const data = loadData();
  const cost = calculateCost(model, inputTokens, outputTokens);
  
  const record = {
    id: Date.now(),
    timestamp: new Date().toISOString(),
    model,
    inputTokens,
    outputTokens,
    totalTokens: inputTokens + outputTokens,
    cost: cost.toFixed(6),
    notes
  };
  
  data.records.push(record);
  saveData(data);
  
  console.log(`✅ Added: ${model} - ${inputTokens} in / ${outputTokens} out = $${cost.toFixed(4)}`);
  return record;
}

// 报告
function report(period = 'all') {
  const data = loadData();
  let records = data.records;
  
  const now = new Date();
  if (period === 'today') {
    const today = now.toISOString().split('T')[0];
    records = records.filter(r => r.timestamp.startsWith(today));
  } else if (period === 'week') {
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    records = records.filter(r => new Date(r.timestamp) >= weekAgo);
  }
  
  if (records.length === 0) {
    console.log('📊 No records found.');
    return;
  }
  
  // 按模型分组统计
  const byModel = {};
  let totalCost = 0;
  
  records.forEach(r => {
    if (!byModel[r.model]) {
      byModel[r.model] = { count: 0, input: 0, output: 0, cost: 0 };
    }
    byModel[r.model].count++;
    byModel[r.model].input += r.inputTokens;
    byModel[r.model].output += r.outputTokens;
    byModel[r.model].cost += parseFloat(r.cost);
    totalCost += parseFloat(r.cost);
  });
  
  console.log(`\n📊 LLM Cost Report (${period})`);
  console.log('═'.repeat(50));
  console.log(`Total Requests: ${records.length}`);
  console.log(`Total Cost: $${totalCost.toFixed(4)}`);
  console.log('─'.repeat(50));
  console.log('By Model:');
  
  Object.entries(byModel).forEach(([model, stats]) => {
    console.log(`  ${model}:`);
    console.log(`    Requests: ${stats.count}`);
    console.log(`    Tokens: ${stats.input} in / ${stats.output} out`);
    console.log(`    Cost: $${stats.cost.toFixed(4)}`);
  });
  
  console.log('═'.repeat(50));
}

// 主命令
const cmd = process.argv[2];
const args = process.argv.slice(3);

if (cmd === 'add') {
  // node tracker.js add --model gpt-4 --input 1000 --output 500
  let model = 'gpt-4';
  let input = 0;
  let output = 0;
  let notes = '';
  
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--model=')) model = args[i].split('=')[1];
    if (args[i].startsWith('--input=')) input = parseInt(args[i].split('=')[1]);
    if (args[i].startsWith('--output=')) output = parseInt(args[i].split('=')[1]);
    if (args[i].startsWith('--notes=')) notes = args[i].split('=')[1];
  }
  
  addRecord(model, input, output, notes);
} else if (cmd === 'report' || cmd === 'today' || cmd === 'week') {
  report(cmd === 'report' ? 'all' : cmd);
} else if (cmd === 'help') {
  console.log(`
LLM Cost Tracker
================
Usage:
  node tracker.js add --model <model> --input <tokens> --output <tokens> [--notes <text>]
  node tracker.js today
  node tracker.js week
  node tracker.js report

Examples:
  node tracker.js add --model gpt-4o --input 5000 --output 2000
  node tracker.js add --model minimax --input 1000 --output 500 --notes "daily report"
  node tracker.js today
  node tracker.js week

Supported Models:
  - OpenAI: gpt-4, gpt-4o, gpt-4o-mini, gpt-3.5-turbo
  - Anthropic: claude-opus, claude-sonnet, claude-haiku
  - MiniMax: minimax, MiniMax-M2.5, MiniMax-M2.1
  - Local: ollama, qwen, llama (free)
`);
} else {
  console.log('LLM Cost Tracker - Type "node tracker.js help" for usage');
  report('today');
}
