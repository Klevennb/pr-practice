import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ActiveReview,
  GuideReadingState,
  LearnerSettings,
  ReviewResult,
  TutorialProgress
} from "../domain/types";
import { repository } from "../persistence/db";

export const queryKeys = {
  active: ["active-review"] as const,
  results: ["review-results"] as const,
  settings: ["settings"] as const,
  tutorial: ["tutorial-progress"] as const,
  guideState: ["guide-reading-state"] as const
};

export function useActiveReview() {
  return useQuery({ queryKey: queryKeys.active, queryFn: () => repository.getActiveReview() });
}

export function useResults() {
  return useQuery({ queryKey: queryKeys.results, queryFn: () => repository.getResults() });
}

export function useResult(id: string) {
  return useQuery({
    queryKey: [...queryKeys.results, id],
    queryFn: () => repository.getResult(id),
    enabled: Boolean(id)
  });
}

export function useSettings() {
  return useQuery({ queryKey: queryKeys.settings, queryFn: () => repository.getSettings() });
}

export function useTutorialProgress() {
  return useQuery({
    queryKey: queryKeys.tutorial,
    queryFn: () => repository.getTutorialProgress()
  });
}

export function useGuideReadingState() {
  return useQuery({
    queryKey: queryKeys.guideState,
    queryFn: () => repository.getGuideReadingState()
  });
}

export function useReviewActions() {
  const client = useQueryClient();
  const invalidate = async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: queryKeys.active }),
      client.invalidateQueries({ queryKey: queryKeys.results })
    ]);
  };

  return {
    saveActive: useMutation({
      mutationFn: (review: ActiveReview) => repository.saveActiveReview(review),
      onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.active })
    }),
    updateActive: useMutation({
      mutationFn: (review: ActiveReview) => repository.updateActiveReview(review)
    }),
    abandon: useMutation({
      mutationFn: () => repository.abandonActiveReview(),
      onSuccess: async () => {
        client.setQueryData(queryKeys.active, null);
        await invalidate();
      }
    }),
    submit: useMutation({
      mutationFn: (result: ReviewResult) => repository.submitReview(result),
      onSuccess: async () => {
        client.setQueryData(queryKeys.active, null);
        await invalidate();
      }
    }),
    archive: useMutation({
      mutationFn: ({ id, archived }: { id: string; archived: boolean }) =>
        repository.setArchived(id, archived),
      onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.results })
    })
  };
}

export function useSaveSettings() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (settings: LearnerSettings) => repository.saveSettings(settings),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.settings })
  });
}

export function useSaveTutorialProgress() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (progress: TutorialProgress) => repository.saveTutorialProgress(progress),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.tutorial })
  });
}

export function useSaveGuideReadingState() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (state: GuideReadingState) => repository.saveGuideReadingState(state),
    onSuccess: () => client.invalidateQueries({ queryKey: queryKeys.guideState })
  });
}
