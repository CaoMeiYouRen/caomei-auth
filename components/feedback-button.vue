<template>
    <div
        v-if="feedbackUrl"
        class="feedback-button-container"
        :class="{inline: variant === 'inline'}"
    >
        <BaseTooltip :content="text">
            <NuxtLink
                :to="feedbackUrl"
                external
                target="_blank"
                class="feedback-button"
                :aria-label="title"
            >
                <i class="mdi mdi-message-text-outline" />
                <!-- <span class="feedback-text">{{ text }}</span> -->
            </NuxtLink>
        </BaseTooltip>
    </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
    title?: string
    text?: string
    variant?: 'floating' | 'inline'
}

const { t } = useI18n()

const props = withDefaults(defineProps<Props>(), {
    title: undefined,
    text: undefined,
    variant: 'floating',
})

const title = computed(() => props.title || t('feedback.title'))
const text = computed(() => props.text || t('feedback.text'))

const config = useRuntimeConfig()
const feedbackUrl = computed(() => config.public.feedbackUrl)
</script>

<style lang="scss" scoped>
.feedback-button-container {
    &.floating {
        position: fixed;
        bottom: 20px;
        right: 20px;
        z-index: 1000;
    }
}

.feedback-button {
    display: flex;
    align-items: center;
    gap: 8px;
    background: $primary-text;
    color: white;
    border: none;
    border-radius: 50px;
    padding: 12px 16px;
    text-decoration: none;
    cursor: pointer;
    box-shadow: 0 4px 12px rgb(230 57 70 / 0.3);
    transition: background-color 0.3s ease, border-color 0.3s ease, color 0.3s ease, box-shadow 0.3s ease, transform 0.3s ease, opacity 0.3s ease, fill 0.3s ease;
    font-weight: 500;

    &:hover {
        background: $primary-dark;
        color: white;
        text-decoration: none;
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgb(230 57 70 / 0.4);
    }

    &:focus {
        outline: 2px solid $primary-text;
        outline-offset: 2px;
    }

    i {
        font-size: $font-size-lg;
        flex-shrink: 0;
    }

    .feedback-text {
        font-size: $font-size-sm;
        white-space: nowrap;
    }
}

// 浮动样式变体
.feedback-button-container:not(.inline) {
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 1000;

    @media (width <= 768px) {
        bottom: 16px;
        right: 16px;

        .feedback-button {
            border-radius: 50%;
            padding: 12px 14px;

            .feedback-text {
                display: none;
            }
        }
    }
}

// 内联样式变体
.feedback-button-container.inline {
    .feedback-button {
        background: transparent;
        color: $secondary-light;
        box-shadow: none;
        border-radius: 8px;
        padding: 0.75rem 1.5rem;

        &:hover {
            background: $background;
            color: $primary-text;
            transform: none;
            box-shadow: none;
        }
    }
}

@include dark-mode {
    .feedback-button-container.inline {
        .feedback-button {
            color: #{$dark-secondary-light};

            &:hover {
                background: #{$dark-background-light};
                color: #{$primary-light};
            }
        }
    }
}
</style>
