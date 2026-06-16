import React, { useState, useEffect } from 'react';
import { View, Text, Button, ScrollView, Input } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import classnames from 'classnames';
import styles from './index.module.scss';
import RecipeCard from '@/components/RecipeCard';
import { recipes } from '@/data/recipes';
import { useAppStore } from '@/store/useAppStore';
import type { Recipe, NightShiftStage } from '@/types';

const stageOptions = [
  { type: 'early', label: '夜班初期', icon: '🌆' },
  { type: 'mid', label: '夜班中期', icon: '🌙' },
  { type: 'late', label: '夜班后期', icon: '🌌' },
  { type: 'pre_sleep', label: '睡前', icon: '😴' },
];

const categoryOptions = [
  { type: 'all', label: '全部', icon: '🍽️' },
  { type: 'refresh', label: '提神', icon: '☕' },
  { type: 'sleep', label: '助眠', icon: '💤' },
  { type: 'energy', label: '能量', icon: '⚡' },
];

const RecipesPage: React.FC = () => {
  const [activeStage, setActiveStage] = useState<NightShiftStage | 'all'>('all');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>(recipes);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareDescription, setShareDescription] = useState('');
  const [localRecipes, setLocalRecipes] = useState<Recipe[]>(recipes);
  const { stageLabels } = useAppStore();

  useEffect(() => {
    filterRecipes();
  }, [activeStage, activeCategory]);

  useDidShow(() => {
    console.log('[RecipesPage] 页面显示');
  });

  const filterRecipes = () => {
    let filtered = localRecipes;

    if (activeCategory !== 'all') {
      filtered = filtered.filter((r) => r.category === activeCategory);
    }

    if (activeStage !== 'all') {
      filtered = filtered.filter((r) => r.suitableStage.includes(activeStage));
    }

    console.log(
      '[RecipesPage] 筛选食谱，阶段:',
      activeStage,
      '分类:',
      activeCategory,
      '数量:',
      filtered.length
    );
    setFilteredRecipes(filtered);
  };

  const handleStageClick = (stage: NightShiftStage | 'all') => {
    console.log('[RecipesPage] 点击阶段:', stage);
    setActiveStage(stage);
  };

  const handleCategoryClick = (category: string) => {
    console.log('[RecipesPage] 点击分类:', category);
    setActiveCategory(category);
  };

  const handleRecipeClick = (recipe: Recipe) => {
    console.log('[RecipesPage] 点击食谱:', recipe.id, recipe.name);
    Taro.navigateTo({
      url: `/pages/recipe-detail/index?id=${recipe.id}`,
    });
  };

  const handleFabClick = () => {
    console.log('[RecipesPage] 点击分享按钮');
    setShowShareModal(true);
  };

  const handleCancelShare = () => {
    console.log('[RecipesPage] 取消分享');
    setShowShareModal(false);
    setShareDescription('');
  };

  const handleSubmitShare = () => {
    console.log('[RecipesPage] 提交分享，描述:', shareDescription);

    if (!shareDescription.trim()) {
      Taro.showToast({
        title: '请输入描述',
        icon: 'none',
      });
      return;
    }

    Taro.chooseImage({
      count: 1,
      success: (res) => {
        console.log('[RecipesPage] 选择图片成功:', res.tempFilePaths);

        const newRecipe: Recipe = {
          id: Date.now().toString(),
          name: '食堂分享',
          description: shareDescription,
          coverImage: res.tempFilePaths[0],
          category: 'energy',
          categoryLabel: '能量',
          suitableStage: ['mid'],
          suitableStageLabels: ['夜班中期'],
          ingredients: [],
          steps: [],
          nutrition: { calories: 0, protein: 0, carbs: 0 },
          author: {
            name: '我',
            avatar: 'https://picsum.photos/id/1005/200/200',
            workplace: '我的工作单位',
          },
          likes: 0,
          isShared: true,
        };

        setLocalRecipes([newRecipe, ...localRecipes]);
        setShowShareModal(false);
        setShareDescription('');

        Taro.showToast({
          title: '分享成功！',
          icon: 'success',
        });
      },
      fail: (err) => {
        console.error('[RecipesPage] 选择图片失败:', err);
        Taro.showToast({
          title: '已取消',
          icon: 'none',
        });
        setShowShareModal(false);
        setShareDescription('');
      },
    });
  };

  const handlePullDownRefresh = () => {
    console.log('[RecipesPage] 下拉刷新');
    setTimeout(() => {
      filterRecipes();
      Taro.stopPullDownRefresh();
    }, 1000);
  };

  useEffect(() => {
    Taro.onPullDownRefresh(handlePullDownRefresh);
    return () => {
      Taro.offPullDownRefresh(handlePullDownRefresh);
    };
  }, []);

  const getStageTip = () => {
    if (activeStage === 'all') {
      return '💡 选择当前夜班阶段，为你推荐最合适的食谱';
    }
    const tips: {
      early: '💡 夜班刚开始，来杯提神饮品，开启精力充沛的夜晚',
      mid: '💡 夜班中期，补充能量，保持状态',
      late: '💡 夜班后期，注意补充营养，坚持就是胜利',
      pre_sleep: '💡 即将下班，选择助眠食物，帮助你更好地休息',
    };
    return tips[activeStage];
  };

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.header}>
        <Text className={styles.title}>🥗 能量食谱卡</Text>
        <Text className={styles.subtitle}>
          根据夜班阶段，为你推荐最合适的食物
        </Text>
      </View>

      <View className={styles.stageSelector}>
        <Text className={styles.label}>📍 当前夜班阶段</Text>
        <ScrollView className={styles.stageTabs} scrollX>
          <View
            className={classnames(styles.stageTab, activeStage === 'all' && styles.active)}
            onClick={() => handleStageClick('all')}>
            <Text className={styles.stageIcon}>👥</Text>
            <Text className={styles.stageLabel}>全部</Text>
          </View>
          {stageOptions.map((stage) => (
            <View
              key={stage.type}
              className={classnames(
                styles.stageTab,
                activeStage === stage.type && styles.active
              )}
              onClick={() => handleStageClick(stage.type)}
            >
              <Text className={styles.stageIcon}>{stage.icon}</Text>
              <Text className={styles.stageLabel}>{stage.label}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <ScrollView className={styles.categoryTabs} scrollX>
        {categoryOptions.map((category) => (
          <View
            key={category.type}
            className={classnames(
              styles.tabItem,
              activeCategory === category.type && styles.active,
              activeCategory === category.type && styles[category.type]
            )}
            onClick={() => handleCategoryClick(category.type)}
          >
            <Text className={styles.tabIcon}>{category.icon}</Text>
            <Text className={styles.tabLabel}>{category.label}</Text>
          </View>
        ))}
      </ScrollView>

      <View className={styles.tipCard}>
        <Text className={styles.tipText}>
          <Text className={styles.emoji}>💡</Text>
          {getStageTip()}
        </Text>
      </View>

      <View className={styles.recipeList}>
        {filteredRecipes.length > 0 ? (
          filteredRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} onClick={handleRecipeClick} />
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emoji}>🍽️</Text>
            <Text className={styles.title}>暂无食谱</Text>
            <Text className={styles.desc}>该条件下暂时没有推荐食谱</Text>
          </View>
        )}
      </View>

      <Button className={styles.fab} onClick={handleFabClick}>
        <Text className={styles.icon}>📸</Text>
      </Button>

      {showShareModal && (
        <View className={styles.shareModal}>
          <View className={styles.modalContent}>
            <Text className={styles.modalTitle}>分享食堂实拍</Text>
            <Text className={styles.modalDesc}>
              分享你今天的宵夜/早餐，让更多工友看到</Text>
            <View className={styles.uploadArea}>
              <Text className={styles.uploadIcon}>📷</Text>
              <Text className={styles.uploadText}>点击选择图片</Text>
            </View>
            <Input
              className={styles.input}
              placeholder="说点什么..."
              value={shareDescription}
              onInput={(e) => setShareDescription(e.detail.value)}
            />
            <View className={styles.actions}>
              <Button className={classnames(styles.btn, styles.cancel)} onClick={handleCancelShare}>
                <Text>取消</Text>
              </Button>
              <Button className={classnames(styles.btn, styles.submit)} onClick={handleSubmitShare}>
                <Text>分享</Text>
              </Button>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default RecipesPage;
