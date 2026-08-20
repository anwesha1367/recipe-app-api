import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from "react-native";
import { useEffect, useState } from "react";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";

import { MealAPI } from "../../services/mealAPI";
import { homeStyles } from "../../assets/styles/home.styles";
import { COLORS } from "../../constants/colors";

import CategoryFilter from "../../components/CategoryFilter";
import RecipeCard from "../../components/RecipeCard";
import LoadingSpinner from "../../components/LoadingSpinner";

const HomeScreen = () => {
  const router = useRouter();

  // All is selected when the screen first loads
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [recipes, setRecipes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featuredRecipe, setFeaturedRecipe] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // --------------------------------------------------
  // LOAD ALL DATA
  // --------------------------------------------------

  const loadData = async () => {
    try {
      setLoading(true);

      const [apiCategories, randomMeals, featuredMeal] =
        await Promise.all([
          MealAPI.getCategories(),
          MealAPI.getRandomMeals(12),
          MealAPI.getRandomMeal(),
        ]);

      // -----------------------------
      // Categories
      // -----------------------------

      const transformedCategories = apiCategories.map((cat, index) => ({
        id: index + 1,
        name: cat.strCategory,
        image: cat.strCategoryThumb,
        description: cat.strCategoryDescription,
      }));

      // Add All at the beginning
      const allCategory = {
        id: 0,
        name: "All",
        image: null,
        description: "All recipes",
      };

      setCategories([allCategory, ...transformedCategories]);

      // -----------------------------
      // All / Random recipes
      // -----------------------------

      const transformedMeals = randomMeals
        .map((meal) => MealAPI.transformMealData(meal))
        .filter((meal) => meal !== null);

      setRecipes(transformedMeals);

      // -----------------------------
      // Featured recipe
      // -----------------------------

      const transformedFeatured =
        MealAPI.transformMealData(featuredMeal);

      setFeaturedRecipe(transformedFeatured);

      console.log("FEATURED RECIPE:", transformedFeatured);
      console.log("FEATURED TITLE:", transformedFeatured?.title);
    } catch (error) {
      console.error("Error loading home data:", error);
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // LOAD ALL RECIPES
  // --------------------------------------------------

  const loadAllRecipes = async () => {
    try {
      const randomMeals = await MealAPI.getRandomMeals(12);

      const transformedMeals = randomMeals
        .map((meal) => MealAPI.transformMealData(meal))
        .filter((meal) => meal !== null);

      setRecipes(transformedMeals);
    } catch (error) {
      console.error("Error loading all recipes:", error);
      setRecipes([]);
    }
  };

  // --------------------------------------------------
  // LOAD CATEGORY RECIPES
  // --------------------------------------------------

  const loadCategoryData = async (category) => {
    try {
      const meals = await MealAPI.filterByCategory(category);

      const transformedMeals = meals
        .map((meal) => MealAPI.transformMealData(meal))
        .filter((meal) => meal !== null);

      setRecipes(transformedMeals);
    } catch (error) {
      console.error("Error loading category data:", error);
      setRecipes([]);
    }
  };

  // --------------------------------------------------
  // CATEGORY SELECT
  // --------------------------------------------------

  const handleCategorySelect = async (category) => {
    console.log("Selected category:", category);

    setSelectedCategory(category);

    if (category === "All") {
      await loadAllRecipes();
    } else {
      await loadCategoryData(category);
    }
  };

  // --------------------------------------------------
  // REFRESH
  // --------------------------------------------------

  const onRefresh = async () => {
    setRefreshing(true);

    try {
      // Reload the complete home screen data
      await loadData();

      // Always return to All after a refresh
      setSelectedCategory("All");
    } finally {
      setRefreshing(false);
    }
  };

  // --------------------------------------------------
  // INITIAL LOAD
  // --------------------------------------------------

  useEffect(() => {
    loadData();
  }, []);

  // --------------------------------------------------
  // LOADING SCREEN
  // --------------------------------------------------

  if (loading && !refreshing) {
    return (
      <LoadingSpinner message="Loading delicious recipes..." />
    );
  }

  // --------------------------------------------------
  // SCREEN
  // --------------------------------------------------

  return (
    <View style={homeStyles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
          />
        }
        contentContainerStyle={homeStyles.scrollContent}
      >
        {/* =========================================
            ANIMAL ICONS
        ========================================== */}

        <View style={homeStyles.welcomeSection}>
          <Image
            source={require("../../assets/images/lamb.png")}
            style={{
              width: 100,
              height: 100,
            }}
          />

          <Image
            source={require("../../assets/images/chicken.png")}
            style={{
              width: 100,
              height: 100,
            }}
          />

          <Image
            source={require("../../assets/images/pork.png")}
            style={{
              width: 100,
              height: 100,
            }}
          />
        </View>

        {/* =========================================
            FEATURED RECIPE
        ========================================== */}

        {featuredRecipe && (
          <View style={homeStyles.featuredSection}>
            <TouchableOpacity
              style={homeStyles.featuredCard}
              activeOpacity={0.9}
              onPress={() =>
                router.push(`/recipe/${featuredRecipe.id}`)
              }
            >
              <View style={homeStyles.featuredImageContainer}>
                {/* Recipe image */}

                <Image
                  source={{ uri: featuredRecipe.image }}
                  style={homeStyles.featuredImage}
                  contentFit="cover"
                  transition={500}
                />

                {/* Dark overlay + text */}

                <View style={homeStyles.featuredOverlay}>
                  {/* Featured badge */}

                  <View style={homeStyles.featuredBadge}>
                    <Text
                      style={homeStyles.featuredBadgeText}
                    >
                      Featured
                    </Text>
                  </View>

                  {/* Bottom content */}

                  <View style={homeStyles.featuredContent}>
                    <Text
                      style={homeStyles.featuredTitle}
                      numberOfLines={2}
                    >
                      {featuredRecipe.title}
                    </Text>

                    {/* Metadata */}

                    <View style={homeStyles.featuredMeta}>
                      {/* Cook time */}

                      <View style={homeStyles.metaItem}>
                        <Ionicons
                          name="time-outline"
                          size={16}
                          color={COLORS.white}
                        />

                        <Text style={homeStyles.metaText}>
                          {featuredRecipe.cookTime}
                        </Text>
                      </View>

                      {/* Servings */}

                      <View style={homeStyles.metaItem}>
                        <Ionicons
                          name="people-outline"
                          size={16}
                          color={COLORS.white}
                        />

                        <Text style={homeStyles.metaText}>
                          {featuredRecipe.servings}
                        </Text>
                      </View>

                      {/* Area */}

                      {featuredRecipe.area && (
                        <View style={homeStyles.metaItem}>
                          <Ionicons
                            name="location-outline"
                            size={16}
                            color={COLORS.white}
                          />

                          <Text style={homeStyles.metaText}>
                            {featuredRecipe.area}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* =========================================
            CATEGORY FILTER
        ========================================== */}

        {categories.length > 0 && (
          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategorySelect}
          />
        )}

        {/* =========================================
            RECIPES
        ========================================== */}

        <View style={homeStyles.recipesSection}>
          {/* Section title */}

          <View style={homeStyles.sectionHeader}>
            <Text style={homeStyles.sectionTitle}>
              {selectedCategory}
            </Text>
          </View>

          {/* Recipe grid */}

          {recipes.length > 0 ? (
            <FlatList
              data={recipes}
              renderItem={({ item }) => (
                <RecipeCard recipe={item} />
              )}
              keyExtractor={(item) => item.id.toString()}
              numColumns={2}
              columnWrapperStyle={homeStyles.row}
              contentContainerStyle={homeStyles.recipesGrid}
              scrollEnabled={false}
            />
          ) : (
            /* Empty state */

            <View style={homeStyles.emptyState}>
              <Ionicons
                name="restaurant-outline"
                size={64}
                color={COLORS.textLight}
              />

              <Text style={homeStyles.emptyTitle}>
                No recipes found
              </Text>

              <Text style={homeStyles.emptyDescription}>
                Try a different category
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default HomeScreen;