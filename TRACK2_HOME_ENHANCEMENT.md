## Track 2: Home Page Enhancement - Implementation Plan

**Date:** December 9, 2024, 4:15 PM  
**Status:** Ready to Implement

---

## 🎯 HOME PAGE ENHANCEMENTS

### Current State
The home page has:
- ✅ Welcome banner
- ✅ Feature grid with 5 cards
- ✅ Responsive design

### Enhancements from Prototype
Need to add:
1. **Market Overview Widget** - Live market data
2. **User Stats Card** - XP, Level, League tier
3. **Quick Actions** - Calculator shortcuts
4. **News Preview** - Latest financial news
5. **Performance Metrics** - Trading/portfolio stats
6. **Placement Summary** - Skill level and ELO

---

## 📋 COMPONENTS TO CREATE

### 1. MarketOverviewWidget
**Location:** `apps/web/components/home/market-overview-widget.tsx`
**Features:**
- Live S&P 500, NASDAQ, DOW indices
- Percentage changes
- Market status (open/closed)
- Top movers

### 2. UserStatsCard
**Location:** `apps/web/components/home/user-stats-card.tsx`
**Features:**
- Current XP and level
- Progress to next level
- League tier badge
- Recent achievements

### 3. QuickActionsGrid
**Location:** `apps/web/components/home/quick-actions-grid.tsx`
**Features:**
- Quick calculator shortcuts
- Recent calculations
- Favorite tools
- Learning resources

### 4. NewsPreviewCard
**Location:** `apps/web/components/home/news-preview-card.tsx`
**Features:**
- Latest 3-5 news articles
- Source and timestamp
- Read more links
- Refresh button

### 5. PerformanceMetricsCard
**Location:** `apps/web/components/home/performance-metrics-card.tsx`
**Features:**
- Trading battle stats
- Simulator performance
- Portfolio returns
- Achievements count

### 6. PlacementSummaryBanner
**Location:** `apps/web/components/home/placement-summary-banner.tsx`
**Features:**
- Skill level badge
- ELO rating
- Recommended section
- Quick jump button

---

## 🚀 IMPLEMENTATION ORDER

1. Create MarketOverviewWidget (30 min)
2. Create UserStatsCard (20 min)
3. Create PlacementSummaryBanner (15 min)
4. Create QuickActionsGrid (25 min)
5. Create NewsPreviewCard (20 min)
6. Create PerformanceMetricsCard (20 min)
7. Update home page layout (15 min)
8. Test and refine (15 min)

**Total Estimated Time:** 2.5 hours

---

## 📐 LAYOUT DESIGN

```
┌─────────────────────────────────────────┐
│ Welcome Banner                           │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Placement Summary (if applicable)        │
└─────────────────────────────────────────┘

┌──────────────┬──────────────┬───────────┐
│ Market       │ User Stats   │ News      │
│ Overview     │ Card         │ Preview   │
└──────────────┴──────────────┴───────────┘

┌─────────────────────────────────────────┐
│ Quick Actions Grid                       │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Feature Grid (existing)                  │
│ - Market Analyzer                        │
│ - Stock Recommendations                  │
│ - Stock Analysis                         │
│ - Index Comparison                       │
│ - Politician Portfolio                   │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ Performance Metrics                      │
└─────────────────────────────────────────┘
```

---

**Ready to implement!**
