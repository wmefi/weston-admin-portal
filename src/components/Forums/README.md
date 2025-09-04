# Forum Components

This directory contains reusable components for working with forums in the admin portal.

## Components

### ForumSelector

A reusable component that provides a consistent interface for selecting forums across the application.

#### Usage

```tsx
import { ForumSelector } from "@/components/Forums/ForumSelector";

function MyComponent() {
  const [selectedForumId, setSelectedForumId] = useState<number | null>(null);

  return (
    <ForumSelector
      selectedForumId={selectedForumId}
      onChange={setSelectedForumId}
      required={true} // Whether the forum is required (adds red * to label)
      label="Forum" // Custom label (default: "Forum")
      helpText="The forum is mandatory." // Custom help text that appears below the selector
    />
  );
}
```

#### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| selectedForumId | `number \| null` | - | The currently selected forum ID |
| onChange | `(id: number \| null) => void` | - | Function called when a forum is selected or deselected |
| required | `boolean` | `true` | Whether the forum selection is required |
| label | `string` | `"Forum"` | The label shown above the selector |
| helpText | `string` | `"The forum is mandatory..."` | Help text shown below the selector |

### ForumContentManager

A component that manages content (articles, videos, etc.) attached to a forum.

#### Usage

```tsx
import { ForumContentManager } from "@/components/Forums/ForumContentManager";

function ForumDetailPage({ forumId }) {
  return (
    <div>
      {/* Forum details */}
      <ForumContentManager forumId={forumId} />
    </div>
  );
}
```

### AttachedContentSection

Shows a list of content items attached to a forum, with the ability to add or remove items.

### AddContentDialog

A dialog for adding content items to a forum.

## Implementation Details

- The ForumSelector uses React Query to fetch forum data
- Forums are searched client-side for better performance
- The selector includes a preview of the selected forum with logo and description
- All components maintain consistent styling with the rest of the admin portal 