import { useState, useEffect } from "react";
import { Plus, Search, Pencil, Trash2, Star, Check, X, Calendar, Eye, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Command, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem } from "@/components/ui/command";
import { useQuery } from "@tanstack/react-query";
import RichTextEditor from "@/components/ui/rich-text-editor";
import { ForumSelector } from "@/components/Forums/ForumSelector";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import { Article, CreateArticleData, UpdateArticleData, articlesService, PaginationData } from "@/services/articles.service";
import { forumsService, Forum } from "@/services/forums.service";
import { specialitiesService } from "@/services/specialities.service";

const ArticlesPage = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [pagination, setPagination] = useState<PaginationData>({
    current_page: 1,
    last_page: 1,
    per_page: 15,
    total: 0
  });
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [currentArticle, setCurrentArticle] = useState<Article | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = useState(false);
  const [specialities, setSpecialities] = useState<{ id: number; name: string }[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  useEffect(() => {
    loadArticles(currentPage);
    loadSpecialities();
  }, [currentPage]);

  const loadSpecialities = async () => {
    try {
      const result = await specialitiesService.list();
      setSpecialities(result);
    } catch (error) {
      console.error("Error loading specialities:", error);
      toast({
        title: "Error",
        description: "Failed to load specialities. Please try again.",
        variant: "destructive",
      });
    }
  };

  const loadArticles = async (page = 1) => {
    setLoading(true);
    try {
      const result = await articlesService.list({ 
        page,
        search: searchQuery.length > 0 ? searchQuery : undefined 
      });
      
      setArticles(result.data);
      setPagination(result.pagination);
    } catch (error) {
      console.error("Error loading articles:", error);
      toast({
        title: "Error",
        description: "Failed to load articles. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddArticle = async (articleData: CreateArticleData) => {
    setIsSubmitting(true);
    try {
      // Log the data being sent
      console.log("Creating article with data:", {
        ...articleData,
        thumbnail_image: articleData.thumbnail_image 
          ? {
              name: articleData.thumbnail_image.name,
              type: articleData.thumbnail_image.type,
              size: articleData.thumbnail_image.size,
            }
          : 'No file'
      });
      
      const newArticle = await articlesService.create(articleData);
      if (newArticle) {
        loadArticles(currentPage); // Reload the current page
        toast({
          title: "Article added",
          description: `"${newArticle.title}" has been added successfully.`,
        });
        setIsAddDialogOpen(false);
      }
    } catch (error: any) {
      console.error("Error adding article:", error);
      const errorMessage = error?.response?.data?.message || "Failed to add article. Please try again.";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateArticle = async (articleData: UpdateArticleData) => {
    setIsSubmitting(true);
    try {
      const updatedArticle = await articlesService.update(articleData);
      if (updatedArticle) {
        loadArticles(currentPage); // Reload the current page
        toast({
          title: "Article updated",
          description: `"${updatedArticle.title}" has been updated successfully.`,
        });
        setIsEditDialogOpen(false);
        setCurrentArticle(null);
      }
    } catch (error) {
      console.error(`Error updating article with id ${articleData.id}:`, error);
      toast({
        title: "Error",
        description: "Failed to update article. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteArticle = (article: Article) => {
    setCurrentArticle(article);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteArticle = async () => {
    if (currentArticle) {
      try {
        await articlesService.delete(currentArticle.id);
        loadArticles(currentPage); // Reload the current page
        toast({
          title: "Article deleted",
          description: `"${currentArticle.title}" has been deleted successfully.`,
        });
      } catch (error) {
        console.error(`Error deleting article with id ${currentArticle.id}:`, error);
        toast({
          title: "Error",
          description: "Failed to delete article. Please try again.",
          variant: "destructive",
        });
      } finally {
        setIsDeleteDialogOpen(false);
        setCurrentArticle(null);
      }
    }
  };

  const handlePreviewArticle = async (id: number) => {
    try {
      const article = await articlesService.get(id);
      if (article) {
        setCurrentArticle(article);
        setIsPreviewDialogOpen(true);
      }
    } catch (error) {
      console.error(`Error previewing article with id ${id}:`, error);
      toast({
        title: "Error",
        description: "Failed to load article preview. Please try again.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date);
  };

  const getSpecialityName = (id: number): string => {
    const speciality = specialities.find(s => s.id === id);
    return speciality ? speciality.name : "Unknown";
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleSearch = () => {
    setCurrentPage(1);
    loadArticles(1);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= pagination.last_page) {
      setCurrentPage(page);
    }
  };

  const handleRefresh = () => {
    setSearchQuery("");
    loadArticles(1);
    setCurrentPage(1);
  };

  const filteredArticles = articles;

  // For rendering pagination
  const renderPaginationItems = () => {
    const items = [];
    const maxPagesToShow = 5;
    
    // Always show first page
    items.push(
      <PaginationItem key="first">
        <PaginationLink 
          isActive={currentPage === 1} 
          onClick={() => handlePageChange(1)}
        >
          1
        </PaginationLink>
      </PaginationItem>
    );

    // Calculate range of pages to show
    let startPage = Math.max(2, currentPage - Math.floor(maxPagesToShow / 2));
    let endPage = Math.min(pagination.last_page - 1, startPage + maxPagesToShow - 3);
    
    // Adjust if we're near the start or end
    if (startPage > 2) {
      items.push(
        <PaginationItem key="ellipsis-start">
          <PaginationEllipsis />
        </PaginationItem>
      );
    }

    // Add middle pages
    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <PaginationItem key={i}>
          <PaginationLink 
            isActive={currentPage === i}
            onClick={() => handlePageChange(i)}
          >
            {i}
          </PaginationLink>
        </PaginationItem>
      );
    }

    // Add ellipsis if needed
    if (endPage < pagination.last_page - 1) {
      items.push(
        <PaginationItem key="ellipsis-end">
          <PaginationEllipsis />
        </PaginationItem>
      );
    }

    // Always show last page if there is more than one page
    if (pagination.last_page > 1) {
      items.push(
        <PaginationItem key="last">
          <PaginationLink 
            isActive={currentPage === pagination.last_page} 
            onClick={() => handlePageChange(pagination.last_page)}
          >
            {pagination.last_page}
          </PaginationLink>
        </PaginationItem>
      );
    }

    return items;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Articles</h2>
          <p className="text-muted-foreground">
            Manage medical articles and publications.
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-1">
              <Plus className="h-4 w-4" /> Add Article
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
            <ArticleForm 
              onSubmit={handleAddArticle} 
              buttonText="Add Article"
              specialities={specialities}
              isSubmitting={isSubmitting}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search articles..."
          className="max-w-sm"
          value={searchQuery}
          onChange={handleSearchChange}
        />
        <Button variant="outline" onClick={handleSearch}>
          Search
        </Button>
        <Button variant="outline" onClick={handleRefresh}>
          Refresh
        </Button>
      </div>

      <div className="border rounded-md">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[300px]">Title</TableHead>
              <TableHead className="w-[100px]">Type</TableHead>
              <TableHead className="w-[100px]">Speciality</TableHead>
              <TableHead className="w-[80px]">Status</TableHead>
              <TableHead className="w-[100px]">Date</TableHead>
              <TableHead className="w-[150px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  Loading articles...
                </TableCell>
              </TableRow>
            ) : filteredArticles.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  No articles found. {searchQuery && "Try a different search term."}
                </TableCell>
              </TableRow>
            ) : (
              filteredArticles.map((article) => (
                <TableRow key={article.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {article.is_featured && (
                        <Star className="h-4 w-4 text-yellow-500" />
                      )}
                      <div className="font-medium">{article.title}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={article.article_type === 'content' ? 'default' : 
                                    article.article_type === 'image' ? 'secondary' : 
                                    article.article_type === 'html' ? 'destructive' : 'outline'}>
                      {article.article_type.charAt(0).toUpperCase() + article.article_type.slice(1)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {article.speciality 
                      ? article.speciality.name 
                      : getSpecialityName(article.speciality_id)
                    }
                  </TableCell>
                  <TableCell>
                    <Badge variant={article.is_published ? "success" : "secondary"}>
                      {article.is_published ? "Published" : "Draft"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {formatDate(article.created_at || '')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost" 
                        size="sm"
                        onClick={() => handlePreviewArticle(article.id)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Dialog open={isEditDialogOpen && currentArticle?.id === article.id} onOpenChange={(open) => {
                        if (!open) {
                          setIsEditDialogOpen(false);
                          setCurrentArticle(null);
                        }
                      }}>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              setCurrentArticle(article);
                              setIsEditDialogOpen(true);
                            }}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                          <ArticleForm 
                            article={currentArticle} 
                            onSubmit={handleUpdateArticle} 
                            buttonText="Update Article" 
                            specialities={specialities}
                            isSubmitting={isSubmitting}
                          />
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteArticle(article)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {pagination && pagination.last_page > 1 && !loading && (
        <div className="mt-4">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious 
                  onClick={() => handlePageChange(currentPage - 1)} 
                  className={currentPage <= 1 ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
              
              {renderPaginationItems()}
              
              <PaginationItem>
                <PaginationNext 
                  onClick={() => handlePageChange(currentPage + 1)} 
                  className={currentPage >= pagination.last_page ? "pointer-events-none opacity-50" : ""}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
          <div className="text-center text-sm text-muted-foreground mt-2">
            Showing {pagination.from || 0} to {pagination.to || 0} of {pagination.total} articles
          </div>
        </div>
      )}

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the article "{currentArticle?.title}"? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground"
              onClick={confirmDeleteArticle}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isPreviewDialogOpen} onOpenChange={setIsPreviewDialogOpen}>
        <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Article Preview</DialogTitle>
          </DialogHeader>
          {currentArticle && (
            <div className="py-4 space-y-4">
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-bold">{currentArticle.title}</h2>
                {currentArticle.is_featured && (
                  <Badge variant="outline" className="text-yellow-600 border-yellow-300">
                    <Star className="h-3 w-3 mr-1" />
                    Featured
                  </Badge>
                )}
              </div>
              
              <div className="flex gap-2 text-sm text-muted-foreground">
                <Badge variant="secondary">
                  {currentArticle.speciality?.name || getSpecialityName(currentArticle.speciality_id)}
                </Badge>
                <div className="flex items-center">
                  <Calendar className="h-3 w-3 mr-1" />
                  {formatDate(currentArticle.created_at || '')}
                </div>
                {currentArticle.views !== undefined && (
                  <div className="flex items-center">
                    <Eye className="h-3 w-3 mr-1" />
                    {currentArticle.views} views
                  </div>
                )}
                <Badge variant={currentArticle.article_type === 'content' ? 'default' : 
                             currentArticle.article_type === 'image' ? 'secondary' : 
                             currentArticle.article_type === 'html' ? 'destructive' : 'outline'}>
                  {currentArticle.article_type === 'content' ? 'Content' : 
                   currentArticle.article_type === 'image' ? 'Image' : 
                   currentArticle.article_type === 'html' ? 'HTML' : 'External Link'}
                </Badge>
              </div>
              
              {currentArticle.thumbnail_image && (
                <div className="w-full max-h-64 overflow-hidden rounded-md">
                  <img 
                    src={currentArticle.thumbnail_image.startsWith('http') 
                      ? currentArticle.thumbnail_image 
                      : currentArticle.thumbnail_image_url || `${import.meta.env.VITE_API_BASE_URL}/${currentArticle.thumbnail_image}`
                    }
                    alt={currentArticle.title}
                    className="w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://placehold.co/800x400?text=No+Image';
                    }}
                  />
                </div>
              )}
              
              {currentArticle.article_type === 'link' && currentArticle.external_url && (
                <div className="p-4 border rounded-md bg-muted/50">
                  <p className="mb-2 font-medium">External Link:</p>
                  <a 
                    href={currentArticle.external_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline break-all"
                  >
                    {currentArticle.external_url}
                  </a>
                </div>
              )}
              
              {currentArticle.article_type === 'content' && (
                <div className="prose prose-sm max-w-none">
                  {currentArticle.content}
                </div>
              )}
              
              {currentArticle.article_type === 'html' && (
                <div className="prose prose-sm max-w-none">
                  <div 
                    dangerouslySetInnerHTML={{ 
                      __html: currentArticle.html_content || '' 
                    }} 
                  />
                </div>
              )}
              
              <div className="flex flex-col gap-1 mt-4 text-sm">
                <div className="flex justify-between">
                  <span>Status:</span>
                  <Badge variant={currentArticle.is_published ? "success" : "secondary"}>
                    {currentArticle.is_published ? "Published" : "Draft"}
                  </Badge>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPreviewDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

interface ArticleFormProps {
  article?: Article;
  onSubmit: (article: CreateArticleData | UpdateArticleData) => void;
  buttonText: string;
  specialities: { id: number; name: string }[];
  isSubmitting?: boolean;
}

const ArticleForm = ({ article, onSubmit, buttonText, specialities, isSubmitting = false }: ArticleFormProps) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [htmlContent, setHtmlContent] = useState("");
  const [specialityId, setSpecialityId] = useState<number>(0);
  const [articleType, setArticleType] = useState<'content' | 'image' | 'link' | 'html'>('content');
  const [externalUrl, setExternalUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [publishDate, setPublishDate] = useState(new Date().toISOString().split('T')[0]);
  const [thumbnailImage, setThumbnailImage] = useState<File | null>(null);
  const [selectedForumId, setSelectedForumId] = useState<number | null>(null);

  // Update form fields when article prop changes or on initial load
  useEffect(() => {
    if (article) {
      setTitle(article.title || "");
      setContent(article.content || "");
      setHtmlContent(article.html_content || "");
      setSpecialityId(article.speciality_id || 0);
      setArticleType(article.article_type || 'content');
      setExternalUrl(article.external_url || "");
      setIsFeatured(article.is_featured ?? false);
      setIsPublished(article.is_published ?? true);
      setPublishDate(
        article.publish_date 
          ? new Date(article.publish_date).toISOString().split('T')[0] 
          : new Date().toISOString().split('T')[0]
      );
      setSelectedForumId(article.forum_id || null);
      setThumbnailImage(null); // Reset file input
    } else {
      // Reset to defaults for new article
      setTitle("");
      setContent("");
      setHtmlContent("");
      setSpecialityId(0);
      setArticleType('content');
      setExternalUrl("");
      setIsFeatured(false);
      setIsPublished(true);
      setPublishDate(new Date().toISOString().split('T')[0]);
      setSelectedForumId(null);
      setThumbnailImage(null);
    }
  }, [article]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!specialityId) {
      alert("Please select a speciality");
      return;
    }
    
    // Check if forum is selected since it's mandatory
    if (!selectedForumId) {
      alert("Please select a forum for this article.");
      return;
    }
    
    if (article) {
      // Update existing article
      const updateData: UpdateArticleData = {
        id: article.id,
        title,
        content,
        speciality_id: specialityId,
        article_type: articleType,
        is_featured: isFeatured,
        is_published: isPublished,
        publish_date: publishDate,
        thumbnail_image: thumbnailImage || undefined,
        forum_id: selectedForumId
      };
      
      if (articleType === 'html') {
        updateData.html_content = htmlContent;
      }
      
      if (articleType === 'link' && externalUrl) {
        updateData.external_url = externalUrl;
      }
      
      // Pass the data to parent component
      onSubmit(updateData);
    } else {
      // Create new article
      const createData: CreateArticleData = {
        title,
        content,
        speciality_id: specialityId,
        article_type: articleType,
        is_featured: isFeatured,
        is_published: isPublished,
        publish_date: publishDate,
        thumbnail_image: thumbnailImage || undefined,
        forum_id: selectedForumId
      };
      
      if (articleType === 'html') {
        createData.html_content = htmlContent;
      }
      
      if (articleType === 'link' && externalUrl) {
        createData.external_url = externalUrl;
      }
      
      // Pass the data to parent component
      onSubmit(createData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="dialog-content-scrollable">
      <DialogHeader>
        <DialogTitle>{article ? 'Edit Article' : 'Add Article'}</DialogTitle>
        <DialogDescription>
          {article ? 'Update article details' : 'Create a new article'}
        </DialogDescription>
      </DialogHeader>
      
      <Tabs defaultValue="content" className="w-full tabs-content-container">
        <TabsList className="w-full grid grid-cols-3">
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="metadata">Metadata & Media</TabsTrigger>
          <TabsTrigger value="forum">Forum Assignment</TabsTrigger>
        </TabsList>
        <TabsContent value="content" className="space-y-4 pt-4 overflow-y-auto max-h-[60vh]">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Article title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>
            
            <div className="grid gap-2">
              <Label>Article Type</Label>
              <div className="flex flex-col space-y-2">
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="content-type"
                    value="content"
                    checked={articleType === 'content'}
                    onChange={() => setArticleType('content')}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="content-type">Content Article</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="image-type"
                    value="image"
                    checked={articleType === 'image'}
                    onChange={() => setArticleType('image')}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="image-type">Image Article</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="link-type"
                    value="link"
                    checked={articleType === 'link'}
                    onChange={() => setArticleType('link')}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="link-type">External Link</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input
                    type="radio"
                    id="html-type"
                    value="html"
                    checked={articleType === 'html'}
                    onChange={() => setArticleType('html')}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="html-type">HTML Content</Label>
                </div>
              </div>
            </div>
            
            {articleType === 'link' && (
              <div className="grid gap-2">
                <Label htmlFor="externalUrl">External URL</Label>
                <Input
                  id="externalUrl"
                  placeholder="https://example.com/article"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  required={articleType === 'link'}
                />
              </div>
            )}
            
            {articleType === 'content' && (
              <div className="grid gap-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  placeholder="Article content"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required={articleType === 'content'}
                  className="min-h-32"
                />
              </div>
            )}
            
            {articleType === 'html' && (
              <div className="grid gap-2">
                <Label htmlFor="htmlContent">HTML Content</Label>
                <div className="border rounded-md max-h-[400px] overflow-hidden">
                  <RichTextEditor
                    value={htmlContent}
                    onChange={setHtmlContent}
                    placeholder="Start writing your HTML content..."
                    className="max-h-[400px]"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Use the rich text editor to create formatted content. You can also paste HTML directly.
                </p>
              </div>
            )}
          </div>
        </TabsContent>
        <TabsContent value="metadata" className="space-y-4 pt-4 overflow-y-auto max-h-[60vh]">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="speciality">Speciality</Label>
              <Select 
                value={specialityId ? String(specialityId) : ""} 
                onValueChange={(val) => setSpecialityId(Number(val))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a speciality" />
                </SelectTrigger>
                <SelectContent>
                  {specialities.map((speciality) => (
                    <SelectItem key={speciality.id} value={String(speciality.id)}>
                      {speciality.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="thumbnailImage">Thumbnail Image</Label>
              <div className="flex items-center gap-4">
                {article?.thumbnail_image && !thumbnailImage && (
                  <div className="relative w-16 h-10 overflow-hidden rounded">
                    <img 
                      src={article.thumbnail_image.startsWith('http') 
                        ? article.thumbnail_image 
                        : article.thumbnail_image_url || `${import.meta.env.VITE_API_BASE_URL}/${article.thumbnail_image}`
                      } 
                      alt="Current thumbnail image"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://placehold.co/640x360?text=No+Image';
                      }}
                    />
                  </div>
                )}
                {thumbnailImage && (
                  <div className="relative w-16 h-10">
                    <div className="w-16 h-10 bg-gray-100 rounded overflow-hidden">
                      {/* Show preview of selected file */}
                      <img 
                        src={URL.createObjectURL(thumbnailImage)}
                        alt="Thumbnail preview"
                        className="h-full w-full object-cover"
                        onLoad={() => console.log("Preview loaded successfully")}
                        onError={() => console.log("Error loading preview")}
                      />
                      <div className="absolute top-0 right-0 bottom-0 left-0 bg-black/10 flex items-center justify-center">
                        <Check className="h-6 w-6 text-green-500" />
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-gray-200"
                      onClick={() => setThumbnailImage(null)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                )}
                <Input
                  id="thumbnailImage"
                  type="file"
                  className="max-w-xs"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      const file = e.target.files[0];
                      console.log("Selected thumbnail image:", file.name, file.type, file.size);
                      if (!file.type.startsWith('image/')) {
                        alert("Please select a valid image file");
                        return;
                      }
                      setThumbnailImage(file);
                    }
                  }}
                  accept="image/*"
                />
              </div>
              <div className="text-xs text-muted-foreground">
                <p>Recommended dimensions: 1200x630px. This field is optional.</p>
                {thumbnailImage && (
                  <p className="text-green-600 mt-1">
                    Selected: {thumbnailImage.name} ({(thumbnailImage.size / 1024).toFixed(1)} KB)
                  </p>
                )}
              </div>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="publishDate">Publish Date</Label>
              <div className="flex items-center gap-4">
                <Input
                  id="publishDate"
                  type="date"
                  value={publishDate}
                  onChange={(e) => setPublishDate(e.target.value)}
                />
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="isPublished" 
                  checked={isPublished}
                  onCheckedChange={(checked) => setIsPublished(checked as boolean)}
                />
                <Label htmlFor="isPublished">Published</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="isFeatured" 
                  checked={isFeatured}
                  onCheckedChange={(checked) => setIsFeatured(checked as boolean)}
                />
                <Label htmlFor="isFeatured">Featured</Label>
              </div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="forum" className="space-y-4 pt-4 overflow-y-auto max-h-[60vh]">
          <div className="grid gap-4">
            <ForumSelector
              selectedForumId={selectedForumId}
              onChange={setSelectedForumId}
              required={true}
              label="Forum"
              helpText="The forum is mandatory and will be used as the author for this article."
            />
          </div>
        </TabsContent>
      </Tabs>
      <DialogFooter className="mt-6">
        <DialogClose asChild>
          <Button type="button" variant="outline" disabled={isSubmitting}>Cancel</Button>
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              {article ? 'Updating...' : 'Adding...'}
            </>
          ) : (
            buttonText
          )}
        </Button>
      </DialogFooter>
    </form>
  );
};

export default ArticlesPage; 