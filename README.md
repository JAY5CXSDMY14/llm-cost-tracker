# LLM Cost Tracker

> 轻量级LLM API调用成本追踪工具

## 功能

- 📊 记录LLM API调用（模型、tokens、数量）
- 💰 自动计算成本（支持多provider）
- 📈 每日/每周成本报表
- 🔒 本地JSON存储，隐私安全

## 支持的模型

| Provider | 模型 |
|----------|------|
| OpenAI | gpt-4, gpt-4o, gpt-4o-mini, gpt-3.5-turbo |
| Anthropic | claude-opus, claude-sonnet, claude-haiku |
| MiniMax | minimax, MiniMax-M2.5, MiniMax-M2.1 |
| 本地(Ollama) | ollama, qwen, llama (免费) |

## 安装

```bash
git clone https://github.com/JAY5CXSDMY14/llm-cost-tracker.git
cd llm-cost-tracker
```

## 使用

```bash
# 添加调用记录
node tracker.js add --model=MiniMax-M2.5 --input=8000 --output=3000 --notes="daily-report"

# 今日成本
node tracker.js today

# 本周成本
node tracker.js week

# 全部历史
node tracker.js report

# 帮助
node tracker.js help
```

## 输出示例

```
📊 LLM Cost Report (today)
══════════════════════════════════════════
Total Requests: 15
Total Cost: $2.34
─────────────────────────────────────────
By Model:
  MiniMax-M2.5:
    Requests: 10
    Tokens: 50000 in / 20000 out
    Cost: $0.70
  claude-sonnet:
    Requests: 5
    Tokens: 10000 in / 5000 out
    Cost: $1.64
══════════════════════════════════════════
```

## 数据存储

数据保存在 `~/.llm-cost-tracker.json`

## License

MIT
