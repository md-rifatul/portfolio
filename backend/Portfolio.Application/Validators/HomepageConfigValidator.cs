using FluentValidation;
using Portfolio.Application.DTOs;

namespace Portfolio.Application.Validators
{
    public class HomepageConfigValidator : AbstractValidator<HomepageConfigDto>
    {
        public HomepageConfigValidator()
        {
            RuleFor(x => x.SectionOrder)
                .Must(order => order is not null && order.Count == HomepageConfigDto.SectionIds.Length
                    && order.Distinct(StringComparer.Ordinal).Count() == order.Count
                    && order.All(id => HomepageConfigDto.SectionIds.Contains(id, StringComparer.Ordinal)))
                .WithMessage("Include every homepage section exactly once in the display order.");
            RuleFor(x => x.SectionCopy)
                .Must(BeValidSectionCopy)
                .WithMessage("Use known homepage sections with eyebrow up to 120, title up to 240, accent up to 160, and description up to 1600 characters.");
            RuleFor(x => x.AvailabilityText).MaximumLength(120).Must(BeSafeText);
            RuleFor(x => x.PrimaryCtaLabel).NotEmpty().MaximumLength(60).Must(BeSafeText);
            RuleFor(x => x.SecondaryCtaLabel).NotEmpty().MaximumLength(60).Must(BeSafeText);
            RuleFor(x => x.MaxProjects).InclusiveBetween(0, 24);
            RuleFor(x => x.MaxExperiences).InclusiveBetween(0, 24);
            RuleFor(x => x.MaxEducations).InclusiveBetween(0, 24);
            RuleFor(x => x.MaxAchievements).InclusiveBetween(0, 24);
            RuleFor(x => x.MaxBlogPosts).InclusiveBetween(0, 24);
            RuleFor(x => x.MaxSkillCategories).InclusiveBetween(0, 24);

            RuleFor(x => x.HighlightedProjectIds).Must(BeValidSelection).WithMessage("Choose up to 100 distinct valid project IDs.");
            RuleFor(x => x.HighlightedExperienceIds).Must(BeValidSelection).WithMessage("Choose up to 100 distinct valid experience IDs.");
            RuleFor(x => x.HighlightedEducationIds).Must(BeValidSelection).WithMessage("Choose up to 100 distinct valid education IDs.");
            RuleFor(x => x.HighlightedAchievementIds).Must(BeValidSelection).WithMessage("Choose up to 100 distinct valid achievement IDs.");
            RuleFor(x => x.HighlightedBlogIds).Must(BeValidSelection).WithMessage("Choose up to 100 distinct valid blog IDs.");
            RuleFor(x => x.HighlightedSkillCategoryIds).Must(BeValidSelection).WithMessage("Choose up to 100 distinct valid skill category IDs.");

            RuleFor(x => x.CustomFaviconUrl)
                .Must(BeSafeImageUrl)
                .WithMessage("The favicon must be empty, a relative upload path, or an HTTP(S) URL of at most 2048 characters.");
        }

        private static bool BeValidSectionCopy(Dictionary<string, HomepageSectionCopyDto>? copy) => copy is not null
            && copy.Count <= HomepageConfigDto.SectionIds.Length
            && copy.All(pair => HomepageConfigDto.SectionIds.Contains(pair.Key, StringComparer.Ordinal)
                && pair.Value is not null
                && IsValidText(pair.Value.Eyebrow, 120)
                && IsValidText(pair.Value.Title, 240)
                && IsValidText(pair.Value.Accent, 160)
                && IsValidText(pair.Value.Description, 1600));

        private static bool IsValidText(string? value, int maxLength) => value is not null && value.Length <= maxLength && BeSafeText(value);
        private static bool BeSafeText(string? value) => value is not null && value.All(character => !char.IsControl(character) || character is '\n' or '\r' or '\t');

        private static bool BeValidSelection(List<string>? ids) => ids is not null
            && ids.Count <= 100
            && ids.All(id => Guid.TryParse(id, out var guid) && guid != Guid.Empty)
            && ids.Distinct(StringComparer.OrdinalIgnoreCase).Count() == ids.Count;

        private static bool BeSafeImageUrl(string? value)
        {
            if (value is null) return false;
            if (value.Length == 0) return true;
            if (value.Length > 2048 || value.Any(char.IsControl) || value.Contains('\\')) return false;
            if (value.StartsWith('/') && !value.StartsWith("//")) return true;
            return Uri.TryCreate(value, UriKind.Absolute, out var uri)
                && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
        }
    }
}
