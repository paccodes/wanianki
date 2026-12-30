<script setup lang="ts">
import { ref } from "vue";

import { version } from "../../package.json";

import {
  ApiKeyDialog,
  BaseButton,
  BaseHeader,
  BaseIcon,
  BaseSelect,
  BaseSpinner,
  BaseSwitch,
  DeckDialog,
  LeechDialog,
  SubjectSelector,
} from "../components";
import {
  isQuizMode,
  quizFont,
  shouldShuffle,
  useDashboard,
  useDecks,
  useLeeches,
  user,
  useRefreshData,
  useTheme,
} from "../composables";
import {
  bookIconPath,
  bugIconPath,
  cardsStackIconPath,
  darkModeIconPath,
  lightIconPath,
  syncIconPath,
} from "../icon-paths";
import { QUIZ_FONT_OPTIONS } from "../quiz-fonts";
import type { ApiKeyPurpose } from "../types";

const { theme, toggleTheme } = useTheme();

const { isRefreshing, refresh } = useRefreshData();

const { decks, saveDeck, removeDeck } = useDecks();

const {
  leeches,
  isLoading: isSyncingLeeches,
  fetchReviewStatistics,
} = useLeeches();

const {
  level,
  selectedSubjectIds,
  selectedSubjects,
  isLoading,
  canReview,
  handleLoadDeck,
  handleLoadLeeches,
  handleSaveDeck,
  handleAddSubjectId,
  handleDeleteSubjectId,
  handleClearSubjectIds,
  handleStartReview,
} = useDashboard(saveDeck);

const deckDialogRef = ref<InstanceType<typeof DeckDialog> | null>(null);
const leechDialogRef = ref<InstanceType<typeof LeechDialog> | null>(null);
const apiKeyDialogRef = ref<InstanceType<typeof ApiKeyDialog> | null>(null);

const openDeckDialog = () => {
  deckDialogRef.value?.open();
};

const openLeechDialog = () => {
  leechDialogRef.value?.open();
};

const handleApiKeySubmit = (apiKey: string, purpose: ApiKeyPurpose) => {
  if (purpose === "leeches") {
    fetchReviewStatistics(apiKey);

    return;
  }

  refresh(apiKey);
};
</script>

<template>
  <div v-if="isLoading" class="loading-page">
    <base-spinner width="96px" height="96px" />
  </div>
  <div v-else class="dashboard-page">
    <base-header>
      <p class="text">
        <span class="user-info">
          Logged in as <b>{{ user?.username }}</b> (level {{ user?.level }})
        </span>
        <span class="header-actions">
          <span class="separator">·&nbsp;</span>
          <button
            class="icon-button"
            :title="
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            "
            @click="toggleTheme"
          >
            <base-icon
              :path="theme === 'dark' ? lightIconPath : darkModeIconPath"
              width="24px"
              height="24px"
            />
          </button>
          <button
            class="icon-button"
            title="Manage saved decks"
            @click="openDeckDialog"
          >
            <base-icon :path="cardsStackIconPath" width="24px" height="24px" />
          </button>
          <button
            class="icon-button leeches-toggle"
            :title="`Drill leeches (${leeches.length})`"
            :disabled="isSyncingLeeches"
            @click="openLeechDialog"
          >
            <base-icon :path="bugIconPath" width="24px" height="24px" />
            <span v-if="leeches.length > 0" class="leech-count">
              {{ leeches.length }}
            </span>
          </button>
          <button
            class="icon-button refresh-button"
            :class="{ refreshing: isRefreshing }"
            title="Check for level changes"
            :disabled="isRefreshing"
            @click="apiKeyDialogRef?.open('refresh')"
          >
            <base-icon :path="syncIconPath" width="24px" height="24px" />
          </button>
          <a
            class="github-link"
            href="https://github.com/paccodes/wanianki"
            target="_blank"
            rel="noopener noreferrer"
            :title="`View source (v${version})`"
          >
            <svg viewBox="0 0 24 24" class="github-icon">
              <path
                fill="currentColor"
                d="M12 1.27a11 11 0 00-3.48 21.46c.55.09.73-.28.73-.55v-1.84c-3.03.64-3.67-1.46-3.67-1.46-.55-1.29-1.28-1.65-1.28-1.65-.92-.65.1-.65.1-.65 1.1 0 1.73 1.1 1.73 1.1.92 1.65 2.57 1.2 3.21.92a2 2 0 01.64-1.47c-2.47-.27-5.04-1.19-5.04-5.5 0-1.1.46-2.1 1.2-2.84a3.76 3.76 0 010-2.93s.91-.28 3.11 1.1c1.8-.49 3.7-.49 5.5 0 2.1-1.38 3.02-1.1 3.02-1.1a3.76 3.76 0 010 2.93c.83.74 1.2 1.74 1.2 2.94 0 4.21-2.57 5.13-5.04 5.4.45.37.82.92.82 2.02v3.03c0 .27.1.64.73.55A11 11 0 0012 1.27"
              />
            </svg>
          </a>
        </span>
      </p>
    </base-header>
    <div class="subject-selection-section">
      <subject-selector
        :level="level!"
        :selected-subject-ids="selectedSubjectIds"
        :selected-subjects="selectedSubjects"
        @add="handleAddSubjectId"
        @delete="handleDeleteSubjectId"
        @clear="handleClearSubjectIds"
      />
    </div>
    <div class="control-section">
      <base-switch
        v-model="shouldShuffle"
        class="shuffle-switch"
        off-label="Ordered"
        on-label="Shuffled"
      />
      <base-button
        :class="{ 'full-row': !isQuizMode }"
        title="Start a fresh review session"
        :left-icon-path="bookIconPath"
        :disabled="!canReview"
        @click="handleStartReview"
      >
        Start review
      </base-button>
      <div class="mode-options">
        <base-switch
          v-model="isQuizMode"
          class="mode-switch"
          off-label="Study mode"
          on-label="Quiz mode"
        />
        <base-select
          v-if="isQuizMode"
          v-model="quizFont"
          label="Quiz font"
          :options="QUIZ_FONT_OPTIONS"
        />
      </div>
    </div>
  </div>
  <deck-dialog
    ref="deckDialogRef"
    :decks="decks"
    :has-selection="canReview"
    @save="handleSaveDeck"
    @load="handleLoadDeck"
    @remove="removeDeck"
  />
  <leech-dialog
    ref="leechDialogRef"
    @drill="handleLoadLeeches"
    @sync="apiKeyDialogRef?.open('leeches')"
  />
  <api-key-dialog ref="apiKeyDialogRef" @submit="handleApiKeySubmit" />
</template>

<style scoped>
.loading-page {
  display: flex;
  width: 100%;
  height: 100%;
  align-items: center;
  justify-content: center;
}

.dashboard-page {
  display: grid;
  width: 100%;
  height: 100%;
  gap: 16px;
  grid-template:
    "header" auto
    "subject-selection" 1fr
    "control" auto / 1fr;
}

.text {
  margin: 0;
  color: var(--foreground-color-1);
  font-size: 0.9rem;
  text-align: center;
}

.text b {
  color: var(--primary-color);
}

.separator {
  color: var(--foreground-color-2);
  margin-inline: 8px;
}

.icon-button {
  display: inline-flex;
  align-items: center;
  border: none;
  margin-right: 12px;
  background: transparent;
  color: var(--foreground-color-1);
  cursor: pointer;
  transition: var(--transition-base);
  vertical-align: middle;
}

.refresh-button {
  margin-right: 16px;
}

.leeches-toggle {
  position: relative;
}

.icon-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.icon-button:hover:not(:disabled) {
  color: var(--primary-color);
}

.refresh-button.refreshing :deep(svg) {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

.leech-count {
  position: absolute;
  right: -2px;
  bottom: -2px;
  color: var(--primary-color);
  font-size: 0.6rem;
  font-weight: 700;
  line-height: 1;
}

.github-link {
  display: inline-flex;
  color: var(--foreground-color-1);
  text-decoration: none;
  transition: var(--transition-base);
  vertical-align: middle;
}

.github-link:hover {
  color: var(--primary-color);
}

.github-icon {
  position: relative;
  bottom: 1px;
  width: 24px;
  height: 24px;
}

.subject-selection-section {
  overflow: hidden;
  grid-area: subject-selection;
}

.control-section {
  display: flex;
  align-items: center;
  justify-content: space-evenly;
  padding: 12px 20px;
  border: 1px solid var(--background-color-3);
  border-radius: var(--radius-md);
  background: linear-gradient(
    180deg,
    var(--background-color-1) 0%,
    var(--background-color-transparent) 100%
  );
  box-shadow: var(--shadow-md);
  grid-area: control;
}

.mode-options {
  display: flex;
  height: 0;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
}

@media (width <= 992px) {
  .text {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }

  .user-info {
    width: 100%;
  }

  .header-actions {
    margin-top: 8px;
  }

  .separator {
    display: none;
  }
}

@media (width <= 768px) {
  .dashboard-page {
    padding: 12px;
    gap: 12px;
  }

  .control-section {
    display: grid;
    justify-content: center;
    padding: 16px;
    gap: 12px;
    grid-template-columns: auto auto;
    justify-items: center;
  }

  .mode-options {
    display: contents;
  }

  .mode-switch,
  .shuffle-switch {
    order: -1;
    grid-column: 1 / -1;
  }

  .mode-switch {
    order: -2;
  }

  .full-row {
    grid-column: 1 / -1;
  }

  .text {
    font-size: 0.85rem;
  }
}

@media (width <= 480px) {
  .dashboard-page {
    min-height: 920px;
    padding: 8px;
    gap: 8px;
  }

  .icon-button,
  .refresh-button {
    margin-right: 6px;
  }

  .leeches-toggle {
    margin-right: 10px;
  }

  .control-section {
    padding: 12px;
  }
}
</style>
