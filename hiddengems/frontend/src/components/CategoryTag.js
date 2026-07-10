import { useApp } from '../context/AppContext';
import { CategoryIcon } from '../utils/categoryIcons';


export default function CategoryTag({ slug, iconOnly = false, className = '' }) {
  const { getCategory } = useApp();
  const category = getCategory(slug);

  return (
    <span className={`d-inline-flex align-items-center gap-1 ${className}`}>
      <CategoryIcon iconKey={category.icon} />
      {!iconOnly && <span>{category.name}</span>}
    </span>
  );
}
