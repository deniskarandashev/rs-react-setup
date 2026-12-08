import type { SearchRequest } from '../../App';

const SearchResults = ({ searchRequest }: { searchRequest: SearchRequest | null }) => {
  return (
    <section aria-label="Search results">
      {searchRequest ? (
        <p>
          Searching for {searchRequest.city} in {searchRequest.units} units
        </p>
      ) : (
        <p>No search request yet.</p>
      )}
    </section>
  );
};

export default SearchResults;
